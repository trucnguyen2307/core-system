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
  ) {
    super(ordersRepository);
  }

  async updateOrder(id: string, dto: UpdateOrderDto): Promise<Order> {
    return await super.update(id, dto as any);
  }

  async updateStatus(id: string, status: OrderStatus) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const order = await queryRunner.manager.findOne(Order, {
        where: { id },
      });

      if (!order) {
        throw new NotFoundException(`Order not found with ID: ${id}`);
      }

      const delivery = await queryRunner.manager.findOne(Delivery, {
        where: { order_id: order.id },
      });

      if (status === OrderStatus.PROCESSING) {
        if (order.status !== OrderStatus.PENDING) {
          throw new BadRequestException('Invalid status transition');
        }

        if (!delivery) {
          const newDelivery = queryRunner.manager.create(Delivery, {
            order_id: order.id,
            delivery_method_id: order.delivery_method_id,
            shipping_address: order.shipping_address,
            status: DeliveryStatus.PENDING,
          });

          await queryRunner.manager.save(newDelivery);
        }

        order.status = OrderStatus.PROCESSING;
      }

      else if (status === OrderStatus.CANCELLED) {
        if (order.status === OrderStatus.DELIVERED) {
          throw new BadRequestException('Cannot cancel delivered order');
        }

        if (delivery) {
          delivery.status = DeliveryStatus.CANCELLED;
          await queryRunner.manager.save(delivery);
        }

        order.status = OrderStatus.CANCELLED;
      }

      else {
        order.status = status;
      }

      await queryRunner.manager.save(order);

      await queryRunner.commitTransaction();

      return {
        message: 'Order status updated successfully',
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
