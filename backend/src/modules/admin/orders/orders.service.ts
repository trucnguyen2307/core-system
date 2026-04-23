import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseService } from 'src/common/base/base.service';
import { DeliveryStatus } from 'src/common/enums/delivery-status';
import { OrderStatus } from 'src/common/enums/order-status.enum';
import { DataSource, Repository } from 'typeorm';
import { Delivery } from '../deliveries/deliveries.entity';
import { Product } from '../products/entities/product.entity';
import { UpdateOrderDto } from './dto/update-order.dto';
import { Order } from './orders.entity';
import { AppNotification } from '../notifications/notification.entity';
import { SocketService } from 'src/modules/socket/socket.service';
import { SocketEvents } from 'src/modules/socket/socket.type';

@Injectable()
export class OrdersService extends BaseService<Order, string> {
  constructor(
    @InjectRepository(Order)
    protected readonly ordersRepository: Repository<Order>,
    @InjectRepository(Product)
    protected readonly productRepository: Repository<Product>,
    @InjectRepository(Delivery)
    private readonly deliveryRepository: Repository<Delivery>,
    private dataSource: DataSource,

    private socketService: SocketService,
  ) {
    super(ordersRepository);
  }

  async updateOrder(id: string, dto: UpdateOrderDto): Promise<Order> {
    return await super.update(id, dto as any);
  }

  async confirmOrder(id: string) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const order = await queryRunner.manager.findOne(Order, {
        where: { id },
        relations: ['user'],
      });

      if (!order) {
        throw new NotFoundException(`Order not found with ID: ${id}`);
      }

      if (order.status !== OrderStatus.PENDING) {
        throw new BadRequestException('Only pending orders can be confirmed');
      }

      order.status = OrderStatus.PROCESSING;
      await queryRunner.manager.save(order);

      let delivery = await queryRunner.manager.findOne(Delivery, {
        where: { order_id: order.id },
      });

      if (!delivery) {
        delivery = queryRunner.manager.create(Delivery, {
          order_id: order.id,
          delivery_method_id: order.delivery_method_id,
          shipping_address: order.shipping_address,
          status: DeliveryStatus.PENDING,
        });

        await queryRunner.manager.save(delivery);
      }

      const notification = queryRunner.manager.create(AppNotification, {
        type: 'NEW_ORDER',
        module: 'delivery',
        title: 'New Delivery Assignment',
        message: `Order #${order?.order_code || 'N/A'} is ready at ${order.shipping_address}`,
        metadata: {
          order_id: order.id,
          delivery_id: delivery.id,
          order_code: order.order_code,
        },
      });

      await queryRunner.manager.save(notification);

      await queryRunner.commitTransaction();

      this.socketService.emitToModule('delivery', SocketEvents.NEW_DELIVERY, {
        id: delivery.id,
        order_id: order.id,
        status: delivery.status,
        shipping_address: delivery.shipping_address,

        order: {
          order_code: order.order_code,
          total_amount: order.total_amount,
          delivery_price: order.delivery_price,
          user: order.user,
        },

        assignedAt: delivery.assignedAt,
        pickedAt: delivery.pickedAt,
        shippedAt: delivery.shippedAt,
        deliveredAt: delivery.deliveredAt,
        failedAt: delivery.failedAt,
      });

      return {
        message: 'Order confirmed and delivery initiated successfully',
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
  async cancelOrder(id: string) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const order = await queryRunner.manager.findOne(Order, {
        where: { id },
        relations: ['user'],
      });

      if (!order) {
        throw new NotFoundException(`Order not found with ID: ${id}`);
      }

      const finalizedStatuses = [OrderStatus.DELIVERED, OrderStatus.CANCELLED];
      if (finalizedStatuses.includes(order.status)) {
        throw new BadRequestException('Cannot cancel a finalized order');
      }

      const prevStatus = order.status;

      order.status = OrderStatus.CANCELLED;
      await queryRunner.manager.save(order);

      const delivery = await queryRunner.manager.findOne(Delivery, {
        where: { order_id: order.id },
      });

      if (delivery) {
        delivery.status = DeliveryStatus.CANCELLED;
        delivery.cancelledAt = new Date();
        await queryRunner.manager.save(delivery);
      }

      const notification = queryRunner.manager.create(AppNotification, {
        type: 'CANCEL_ORDER',
        module: 'orders',
        title: 'Order Status Updated',
        message: `Order #${order.order_code || order.id} is now ${order.status}`,
        metadata: {
          order_id: order.id,
          order_code: order.order_code,
          previous_status: prevStatus,
          new_status: order.status,
          delivery_id: delivery?.id || null,
          cancelled_at: new Date(),
        },
      });

      await queryRunner.manager.save(notification);

      await queryRunner.commitTransaction();

      if (delivery) {
        this.socketService.emitToModule(
          'delivery',
          SocketEvents.DELIVERY_UPDATED,
          {
            id: delivery.id,
            order_id: order.id,
            status: delivery.status,
            cancelledAt: delivery.cancelledAt,
          },
        );
      }

      return {
        message: 'Order and delivery cancelled successfully',
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Update the status of an order.
   * - Validates order existence
   * - Updates status and returns minimal response data
   */
  async getRevenueStats() {
    const currentYear = new Date().getFullYear();

    const rawStats = await this.ordersRepository
      .createQueryBuilder('order')
      .select('MONTH(order.createdAt)', 'month')
      .addSelect('SUM(order.total_amount)', 'revenue')
      .where('YEAR(order.createdAt) = :year', { year: currentYear })
      .andWhere('order.status = :status', {
        status: OrderStatus.DELIVERED,
      })
      .groupBy('MONTH(order.createdAt)')
      .getRawMany();

    const result = Array.from({ length: 12 }, (_, i) => {
      const month = i + 1;
      const found = rawStats.find((r) => Number(r.month) === month);

      return {
        month,
        revenue: found ? Number(found.revenue) : 0,
      };
    });

    return result;
  }
}
