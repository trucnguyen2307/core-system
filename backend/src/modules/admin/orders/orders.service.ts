// src/modules/admin/orders/orders.service.ts
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, FindManyOptions } from 'typeorm';
import { BaseService } from 'src/common/base/base.service';
import { Order } from './orders.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrderStatus } from 'src/common/enums/order-status.enum';
import { Product } from '../products/entities/product.entity';
import { DeliveryType } from 'src/common/enums/delivery-type.enum';
import { OrderItem } from '../order-item/order-items.entity';
import { Staff } from '../staffs/staffs.entity';

@Injectable()
export class OrdersService extends BaseService<Order, string> {
  constructor(
    @InjectRepository(Order)
    protected readonly ordersRepository: Repository<Order>,
    @InjectRepository(Product)
    protected readonly productRepository: Repository<Product>,
    private dataSource: DataSource,
  ) {
    super(ordersRepository);
  }
  /**
   * Create a new order with transaction handling.
   * - Validates input items
   * - Calculates total amount based on product prices in DB
   * - Generates a unique order code
   * - Saves order and related order items atomically
   */
  async createOrder(dto: CreateOrderDto): Promise<Order> {
    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('Order must contain at least one product');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      let calculatedTotalAmount = 0;
      const orderItemsToSave = [];

      for (const item of dto.items) {
        const product = await queryRunner.manager.findOne(Product, {
          where: { product_code: item.product_id },
        });

        if (!product) {
          throw new NotFoundException(
            `Product not found with code: ${item.product_id}`,
          );
        }

        const priceAtPurchase = product.price;
        calculatedTotalAmount += priceAtPurchase * item.quantity;

        orderItemsToSave.push({
          product_id: product.id,
          quantity: item.quantity,
          price: priceAtPurchase,
        });
      }

      const firstProductCode = dto.items[0].product_id;
      const randomOrderNum = Math.floor(
        10000000 + Math.random() * 90000000,
      ).toString();
      const deliveryKey =
        dto.delivery_type === DeliveryType.STANDARD ? '1' : '2';
      const generatedOrderCode = `${deliveryKey}${firstProductCode}${randomOrderNum}`;

      const newOrder = queryRunner.manager.create(Order, {
        user_id: dto.user_id,
        shipping_address: dto.shipping_address,
        delivery_type: dto.delivery_type,
        status: OrderStatus.PENDING,
        order_code: generatedOrderCode,
        total_amount: calculatedTotalAmount,
      });

      const savedOrder = await queryRunner.manager.save(newOrder);

      for (const itemData of orderItemsToSave) {
        const newItem = queryRunner.manager.create(OrderItem, {
          ...itemData,
          order_id: savedOrder.id,
        });
        await queryRunner.manager.save(newItem);
      }

      await queryRunner.commitTransaction();
      return savedOrder;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Update order information by ID.
   */
  async updateOrder(id: string, dto: UpdateOrderDto): Promise<Order> {
    return await super.update(id, dto as any);
  }

  /**
   * Update the status of an order.
   * - Validates order existence
   * - Updates status and returns minimal response data
   */
  async updateStatus(id: string, status: OrderStatus) {
    const order = await this.ordersRepository.findOne({
      where: { id: id as any },
    });

    if (!order) {
      throw new NotFoundException(`Order not found with ID: ${id}`);
    }

    order.status = status;
    await this.ordersRepository.save(order);

    return {
      message: 'Order status updated successfully',
    };
  }
}
