// src/modules/admin/orders/orders.service.ts
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from 'src/common/base/base.service';
import { Order } from './orders.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrderStatus } from 'src/common/enums/order-status.enum';
import { Product } from '../products/entities/product.entity';
import { DeliveryType } from 'src/common/enums/delivery-type.enum';
import { DataSource } from 'typeorm';
import { OrderItem } from '../order-item/order-items.entity';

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

  async createOrder(dto: CreateOrderDto): Promise<Order> {
    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('Đơn hàng phải có ít nhất 1 sản phẩm');
    }

    // Mở Transaction
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      let calculatedTotalAmount = 0;
      const orderItemsToSave = [];

      // 1. Lặp qua từng item để tính tiền và chuẩn bị dữ liệu
      for (const item of dto.items) {
        const product = await queryRunner.manager.findOne(Product, {
          where: { product_code: item.product_id }, // product_id ở đây là GA00001
        });

        if (!product) {
          throw new NotFoundException(
            `Không tìm thấy sản phẩm mã: ${item.product_id}`,
          );
        }

        // Tự tính tổng tiền từ giá thật dưới DB (Ví dụ SP có cột price)
        const priceAtPurchase = product.price; // Giả sử bảng Product có cột price
        calculatedTotalAmount += priceAtPurchase * item.quantity;

        // Chuẩn bị dữ liệu cho bảng OrderItem
        orderItemsToSave.push({
          product_id: product.id, // ID thật (UUID)
          quantity: item.quantity,
          price: priceAtPurchase, // Lưu cứng giá lúc mua vào order_item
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

  async updateOrder(id: string, dto: UpdateOrderDto): Promise<Order> {
    return await super.update(id, dto as any);
  }

  async updateStatus(id: string, status: OrderStatus) {
    const order = await this.ordersRepository.findOne({
      where: { id: id as any },
    });

    if (!order) {
      throw new NotFoundException(`Không tìm thấy đơn hàng với ID: ${id}`);
    }
    order.status = status;
    const updatedOrder = await this.ordersRepository.save(order);

    return {
      message: 'Cập nhật trạng thái thành công',
      data: {
        id: updatedOrder.id,
        order_code: updatedOrder.order_code,
        status: updatedOrder.status,
        updatedAt: updatedOrder.updatedAt,
      },
    };
  }
}
