import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { BaseService } from 'src/common/base/base.service';
import { Delivery } from './deliveries.entity';
import { Staff } from '../staffs/staffs.entity';
import { DeliveryStatus } from 'src/common/enums/delivery-status';
import { OrderStatus } from 'src/common/enums/order-status.enum';
import { Order } from '../orders/orders.entity';
import { OrderItem } from '../order-item/order-items.entity';
import { OrderItemStatus } from 'src/common/enums/oder-item-status.enum';
import { SocketService } from 'src/modules/socket/socket.service';
import { SocketEvents } from 'src/modules/socket/socket.type';
import { NotificationService } from '../notifications/notification.service';

@Injectable()
export class DeliveryService extends BaseService<Delivery, number> {
  constructor(
    @InjectRepository(Delivery)
    protected readonly repository: Repository<Delivery>,
    @InjectRepository(Staff)
    protected readonly staffRepository: Repository<Staff>,
    private readonly dataSource: DataSource,
    private readonly socketService: SocketService,
    private readonly notificationService: NotificationService,
  ) {
    super(repository);
  }

  /**
   * Creates notification records for both delivery and order modules
   */
  private async createNotification(
    delivery: Delivery,
    type: string,
    message: string,
  ) {
    const metadata = {
      delivery_id: delivery.id,
      order_id: delivery.order_id,
      order_code: delivery.order?.order_code,
      retry_count: delivery.retry_count,
      fail_reason: delivery.fail_reason,
    };

    await this.notificationService.create({
      type,
      module: 'delivery',
      title: 'Delivery Update',
      message,
      metadata,
    });

    await this.notificationService.create({
      type,
      module: 'orders',
      title: 'Order Status Update',
      message: `Order #${delivery.order?.order_code} is now ${delivery.order.status} (Delivery: ${delivery.status})`,
      metadata,
    });
  }

  /**
   * Main entry point for updating delivery status
   */
  async updateStatus(
    id: number,
    status: DeliveryStatus,
    staff?: { id: string; staff_code: string; staffName?: string },
    fail_reason?: string,
  ) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const delivery = await queryRunner.manager.findOne(Delivery, {
        where: { id },
        relations: ['order'],
        lock: { mode: 'pessimistic_write' },
      });

      if (!delivery) throw new BadRequestException('Delivery record not found');

      this.validateTerminalState(delivery);
      this.validateOwnership(delivery, staff, status);

      const now = new Date();

      switch (status) {
        case DeliveryStatus.ASSIGNED:
          this.handleAssigned(delivery, staff, now);
          break;
        case DeliveryStatus.PICKED:
          this.handlePicked(delivery, now);
          break;
        case DeliveryStatus.SHIPPING:
          this.handleShipping(delivery, now);
          break;
        case DeliveryStatus.DELIVERED:
          this.handleDelivered(delivery, now);
          await queryRunner.manager.update(
            OrderItem,
            { order_id: delivery.order_id },
            { status: OrderItemStatus.DELIVERED },
          );
          break;
        case DeliveryStatus.FAILED:
          this.handleFailed(delivery, fail_reason);
          break;
        case DeliveryStatus.REJECTED:
          this.handleRejected(delivery);
          break;
        default:
          throw new BadRequestException('Invalid delivery status');
      }

      this.backfillPrecedingTimestamps(delivery, now);

      await queryRunner.manager.save(Order, delivery.order);
      const saved = await queryRunner.manager.save(Delivery, delivery);

      await queryRunner.commitTransaction();
      await this.handleAfterUpdate(saved, staff);

      return saved;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Handles post-update logic including notifications and socket events
   */
  private async handleAfterUpdate(delivery: Delivery, staff: any) {
    let message = `Delivery of Order #${delivery.order?.order_code} is now ${delivery.status}`;
    if (staff?.staff_code) message += ` by ${staff.staff_code}`;

    const typeMap = {
      [DeliveryStatus.ASSIGNED]: 'ASSIGNED',
      [DeliveryStatus.PICKED]: 'PICKED',
      [DeliveryStatus.SHIPPING]: 'SHIPPING',
      [DeliveryStatus.DELIVERED]: 'DELIVERED',
      [DeliveryStatus.FAILED]: 'FAILED',
      [DeliveryStatus.PENDING]: 'RETRY',
    };

    const type = typeMap[delivery.status];
    if (type) {
      await this.createNotification(delivery, type, message);
    }

    this.handleBroadcastUpdate(delivery);
  }

  /**
   * Prevents updates when order or delivery is already in terminal state
   */
  private validateTerminalState(delivery: Delivery) {
    const terminalOrderStates = [
      OrderStatus.CANCELLED,
      OrderStatus.DELIVERED,
      OrderStatus.COMPLETED,
      OrderStatus.FAILED,
    ];
    if (terminalOrderStates.includes(delivery.order.status)) {
      throw new BadRequestException(
        `Order is already ${delivery.order.status}`,
      );
    }

    const terminalDeliveryStates = [
      DeliveryStatus.DELIVERED,
      DeliveryStatus.CANCELLED,
      DeliveryStatus.FAILED,
    ];
    if (terminalDeliveryStates.includes(delivery.status)) {
      throw new BadRequestException(`Delivery is already ${delivery.status}`);
    }
  }

  /**
   * Validates that only assigned staff can update the delivery
   */
  private validateOwnership(
    delivery: Delivery,
    staff: any,
    status: DeliveryStatus,
  ) {
    if (delivery.staff_id && staff && delivery.staff_id !== staff.id) {
      throw new BadRequestException(
        'Permission denied: This task belongs to another staff member',
      );
    }
    if (status === DeliveryStatus.ASSIGNED && delivery.staff_id) {
      throw new BadRequestException(
        'Conflict: This delivery is already claimed',
      );
    }
  }

  /**
   * Fills in any preceding timestamps that are null when a status is skipped.
   * Ensures no gap in the timeline when jumping (e.g. PENDING → SHIPPING).
   */
  private backfillPrecedingTimestamps(delivery: Delivery, now: Date) {
    const sequence: Array<{
      key: 'assignedAt' | 'pickedAt' | 'shippedAt' | 'deliveredAt';
      status: DeliveryStatus;
    }> = [
      { key: 'assignedAt', status: DeliveryStatus.ASSIGNED },
      { key: 'pickedAt', status: DeliveryStatus.PICKED },
      { key: 'shippedAt', status: DeliveryStatus.SHIPPING },
      { key: 'deliveredAt', status: DeliveryStatus.DELIVERED },
    ];

    const currentIdx = sequence.findIndex((s) => s.status === delivery.status);
    if (currentIdx === -1) return;

    for (let i = 0; i <= currentIdx; i++) {
      if (!delivery[sequence[i].key]) {
        delivery[sequence[i].key] = now;
      }
    }
  }

  /**
   * Assigns delivery to a staff
   */
  private handleAssigned(delivery: Delivery, staff: any, now: Date) {
    if (!staff) throw new BadRequestException('Staff is required');
    delivery.staff_id = staff.id;
    delivery.staff_code = staff.staff_code;
    delivery.status = DeliveryStatus.ASSIGNED;
    delivery.assignedAt = now;
    delivery.order.status = OrderStatus.ASSIGNED;
  }

  /**
   * Marks delivery as picked up
   */
  private handlePicked(delivery: Delivery, now: Date) {
    delivery.status = DeliveryStatus.PICKED;
    delivery.pickedAt = now;
    delivery.order.status = OrderStatus.SHIPPED;
  }

  /**
   * Marks delivery as in shipping
   */
  private handleShipping(delivery: Delivery, now: Date) {
    delivery.status = DeliveryStatus.SHIPPING;
    delivery.shippedAt = now;
    delivery.order.status = OrderStatus.SHIPPED;
  }

  /**
   * Marks delivery as delivered
   */
  private handleDelivered(delivery: Delivery, now: Date) {
    delivery.status = DeliveryStatus.DELIVERED;
    delivery.deliveredAt = now;
    delivery.order.status = OrderStatus.DELIVERED;
  }

  /**
   * Handles failure logic with retry mechanism
   */
  private handleFailed(delivery: Delivery, fail_reason?: string) {
    if (!fail_reason?.trim())
      throw new BadRequestException('Failure reason is required');
    delivery.retry_count += 1;
    delivery.failedAt = new Date();

    if (delivery.retry_count < 3) {
      delivery.fail_reason = fail_reason;
      this.resetDelivery(delivery);
      delivery.order.status = OrderStatus.PROCESSING;
    } else {
      delivery.status = DeliveryStatus.FAILED;
      delivery.fail_reason = 'Delivery failed after 3 attempts';
      delivery.order.status = OrderStatus.FAILED;
    }
  }

  /**
   * Handles rejection by shipper
   */
  private handleRejected(delivery: Delivery) {
    this.resetDelivery(delivery);
    delivery.order.status = OrderStatus.PROCESSING;
  }

  /**
   * Resets delivery for reassignment
   */
  private resetDelivery(delivery: Delivery) {
    delivery.status = DeliveryStatus.PENDING;
    delivery.staff_id = null;
    delivery.staff_code = null;
    delivery.assignedAt = null;
    delivery.pickedAt = null;
    delivery.shippedAt = null;
    delivery.deliveredAt = null;
    delivery.failedAt = null;
  }

  /**
   * Broadcasts real-time updates via socket
   */
  private handleBroadcastUpdate(delivery: Delivery) {
    const payload = {
      id: delivery.id,
      order_id: delivery.order_id,
      order_code: delivery.order?.order_code,
      status: delivery.status,
      order_status: delivery.order.status,
      staff_code: delivery.staff_code,
      retry_count: delivery.retry_count,
      fail_reason: delivery.fail_reason,
      assignedAt: delivery.assignedAt,
      pickedAt: delivery.pickedAt,
      shippedAt: delivery.shippedAt,
      deliveredAt: delivery.deliveredAt,
      failedAt: delivery.failedAt,
      updatedAt: new Date(),
    };

    this.socketService.emitToModule(
      'delivery',
      SocketEvents.DELIVERY_UPDATED,
      payload,
    );

    this.socketService.emitToModule('orders', SocketEvents.ORDER_UPDATED, {
      id: delivery.order.id,
      order_code: delivery.order.order_code,
      status: delivery.order.status,
    });

    if (delivery.order.user_id) {
      this.socketService.emitToUser(
        delivery.order.user_id,
        SocketEvents.DELIVERY_UPDATED,
        payload,
      );
    }
  }
}
