// src/modules/admin/orders/orders.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from 'src/common/base/base.service';
import { Order } from './orders.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrderStatus } from 'src/common/enums/order-status.enum';
import { Product } from '../products/entities/product.entity';
import { DeliveryType } from 'src/common/enums/delivery-type.enum';

@Injectable()
export class OrdersService extends BaseService<Order, string> {
  constructor(
    @InjectRepository(Order)
    protected readonly ordersRepository: Repository<Order>,
    @InjectRepository(Product)
    protected readonly productRepository: Repository<Product>,
  ) {
    super(ordersRepository);
  }

  async createOrder(dto: CreateOrderDto): Promise<Order> {
    const product = await this.productRepository.findOne({
      where: { product_code: dto.product_id },
    });

    if (!product) {
      throw new NotFoundException(
        `Không tìm thấy sản phẩm với ID: ${dto.product_id}`,
      );
    }
    const randomOrderNum = Math.floor(
      10000000 + Math.random() * 90000000,
    ).toString();
    const deliveryKey = dto.delivery_type === DeliveryType.STANDARD ? '1' : '2';
    const generatedOrderCode = `${deliveryKey}${product.product_code}${randomOrderNum}`;

    const orderData = {
      ...dto,
      order_code: generatedOrderCode,
      status: OrderStatus.PENDING,
    };
    return await super.create(orderData as any);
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
