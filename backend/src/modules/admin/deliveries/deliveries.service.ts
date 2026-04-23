/* backend/src/modules/delivery/delivery.service.ts */
import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { BaseService } from 'src/common/base/base.service';
import { Delivery } from './deliveries.entity';
import { Staff } from '../staffs/staffs.entity';
import { DeliveryStatus } from 'src/common/enums/delivery-status';
import { OrderStatus } from 'src/common/enums/order-status.enum';
import { Order } from '../orders/orders.entity';
import { SocketService } from 'src/modules/socket/socket.service';
import { SocketEvents } from 'src/modules/socket/socket.type';

@Injectable()
export class DeliveryService extends BaseService<Delivery, number> {
  constructor(
    @InjectRepository(Delivery)
    protected readonly repository: Repository<Delivery>,

    @InjectRepository(Staff)
    protected readonly staffRepository: Repository<Staff>,

    private readonly dataSource: DataSource,
    private readonly socketService: SocketService,
  ) {
    super(repository);
  }

  async updateStatus(
    id: number,
    status: DeliveryStatus,
    staff?: { id: string; staff_code: string },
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

      if (!delivery) {
        throw new BadRequestException('Delivery record not found');
      }

      /**
       * VALIDATION: Check the master Order status
       * If Admin already cancelled the order, prevent any further delivery actions
       */
      if (delivery.order.status === OrderStatus.CANCELLED) {
        throw new BadRequestException(
          'Action denied: The associated order has been cancelled by Admin',
        );
      }

      this.validateOwnership(delivery, staff, status);

      switch (status) {
        case DeliveryStatus.ASSIGNED:
          this.handleAssigned(delivery, staff);
          break;
        case DeliveryStatus.PICKED:
          this.handlePicked(delivery);
          break;
        case DeliveryStatus.SHIPPING:
          this.handleShipping(delivery);
          break;
        case DeliveryStatus.DELIVERED:
          this.handleDelivered(delivery);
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

      await queryRunner.manager.save(Order, delivery.order);
      const saved = await queryRunner.manager.save(Delivery, delivery);

      await queryRunner.commitTransaction();

      // --- BROADCAST REAL-TIME EVENT ---
      this.handleBroadcastUpdate(saved);

      return saved;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Centralized broadcast logic for delivery updates
   */
  private handleBroadcastUpdate(delivery: Delivery) {
    const payload = {
      id: delivery.id,
      order_id: delivery.order_id,
      status: delivery.status,
      order_status: delivery.order.status,
      staff_code: delivery.staff_code,
      updatedAt: new Date(),
    };

    this.socketService.emitToModule(
      'delivery',
      SocketEvents.DELIVERY_UPDATED,
      payload,
    );

    if (delivery.order.user_id) {
      this.socketService.emitToUser(
        delivery.order.user_id,
        SocketEvents.ORDER_UPDATED,
        payload,
      );
    }
  }

  /**
   * Ensures only the assigned staff (or first claimant) can modify the record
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
   * Handles staff assignment and moves order to ASSIGNED
   */
  private handleAssigned(delivery: Delivery, staff: any) {
    if (!staff) {
      throw new BadRequestException(
        'Staff credentials required for assignment',
      );
    }
    delivery.staff_id = staff.id;
    delivery.staff_code = staff.staff_code;
    delivery.status = DeliveryStatus.ASSIGNED;
    delivery.assignedAt = new Date();
    delivery.order.status = OrderStatus.ASSIGNED;
  }

  /**
   * Handles warehouse pickup
   */
  private handlePicked(delivery: Delivery) {
    delivery.status = DeliveryStatus.PICKED;
    delivery.pickedAt = new Date();
    delivery.order.status = OrderStatus.PROCESSING;
  }

  /**
   * Handles transit start and updates order to SHIPPED
   */
  private handleShipping(delivery: Delivery) {
    delivery.status = DeliveryStatus.SHIPPING;
    delivery.shippedAt = new Date();
    delivery.order.status = OrderStatus.SHIPPED;
  }

  /**
   * Marks delivery and order as delivered
   */
  private handleDelivered(delivery: Delivery) {
    delivery.status = DeliveryStatus.DELIVERED;
    delivery.deliveredAt = new Date();
    delivery.order.status = OrderStatus.DELIVERED;
  }

  /**
   * Records failure attempt with mandatory reason
   */
  private handleFailed(delivery: Delivery, fail_reason?: string) {
    if (!fail_reason || fail_reason.trim() === '') {
      throw new BadRequestException('Failure reason is required');
    }
    delivery.status = DeliveryStatus.FAILED;
    delivery.fail_reason = fail_reason;
    delivery.failedAt = new Date();
  }

  /**
   * Shipper rejects the task: Returns delivery to pool, order back to PROCESSING
   */
  private handleRejected(delivery: Delivery) {
    delivery.status = DeliveryStatus.PENDING;
    delivery.staff_id = null;
    delivery.staff_code = null;
    delivery.order.status = OrderStatus.PROCESSING;
  }
}
