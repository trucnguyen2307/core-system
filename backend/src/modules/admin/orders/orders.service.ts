// src/modules/admin/orders/orders.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from 'src/common/base/base.service';
import { Order } from './orders.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';

@Injectable()
export class OrdersService extends BaseService<Order, string> {
  // Dùng string vì id là bigint
  constructor(
    @InjectRepository(Order)
    protected readonly ordersRepository: Repository<Order>,
  ) {
    super(ordersRepository);
  }

  async createOrder(dto: CreateOrderDto): Promise<Order> {
    // 1. Sinh số đơn đặt hàng ngẫu nhiên 8 chữ số (Trong thực tế có thể dùng Sequence của DB để tịnh tiến)
    const randomOrderNum = Math.floor(
      10000000 + Math.random() * 90000000,
    ).toString();

    // 2. Ghép mã: 1 số delivery + 7 số product + 8 số random = 16 chữ số
    const generatedOrderCode = `${dto.delivery_type}${dto.product_id}${randomOrderNum}`;

    // 3. Chuẩn bị dữ liệu để lưu vào DB (loại bỏ product_id vì bảng order không chứa nó)
    const orderData = {
      user_id: dto.user_id,
      delivery_type: dto.delivery_type,
      total_amount: dto.total_amount,
      shipping_address: dto.shipping_address,
      order_code: generatedOrderCode, // Gắn mã đã sinh vào
    };

    // 4. Gọi hàm create của BaseService
    return await super.create(orderData as any);
  }

  async updateOrder(id: string, dto: UpdateOrderDto): Promise<Order> {
    return await super.update(id, dto as any);
  }
}
