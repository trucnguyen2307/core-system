import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from 'src/modules/admin/orders/orders.entity';
import { Staff } from 'src/modules/admin/staffs/staffs.entity';
import { Product } from 'src/modules/admin/products/entities/product.entity'; // 👈 Cần thêm cái này
import { OrderStatus } from 'src/common/enums/order-status.enum';
import { DeliveryType } from 'src/common/enums/delivery-type.enum';

@Injectable()
export class OrderSeed {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(Staff)
    private readonly staffRepo: Repository<Staff>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>, // 👈 Inject thêm bảng Product
  ) {}

  async run(): Promise<void> {
    const count = await this.orderRepo.count();
    if (count > 0) return;

    const staff = await this.staffRepo.findOne({
      where: { email: 'staff1@gmail.com' },
    });
    const staffId = staff ? staff.id : null;

    const products = await this.productRepo.find();
    if (products.length === 0) {
      console.log('⚠️ Hãy seed Products trước!');
      return;
    }

    const dummyUserId = '123e4567-e89b-12d3-a456-426614174000';
    const ordersToInsert: Partial<Order>[] = [];

    for (let i = 0; i < products.length; i++) {
      const product = products[i];

      // 1. Loại giao hàng (1 chữ số)
      const deliveryValue = i % 2 === 0 ? '1' : '2';
      const deliveryType =
        i % 2 === 0 ? DeliveryType.STANDARD : DeliveryType.EXPRESS;

      // 2. ID sản phẩm (7 ký tự) - LẤY TRỰC TIẾP TỪ PRODUCT_CODE
      // Ví dụ: 'GA00001'
      const productCodePart = product.product_code;

      // 3. Số đơn đặt hàng (8 chữ số ngẫu nhiên)
      const randomOrderNum = Math.floor(
        10000000 + Math.random() * 90000000,
      ).toString();

      // GHÉP MÃ: 1 + 7 + 8 = 16 ký tự
      const orderCode = `${deliveryValue}${productCodePart}${randomOrderNum}`;

      ordersToInsert.push({
        order_code: orderCode,
        user_id: dummyUserId,
        staff_id: staffId,
        status: i === 0 ? OrderStatus.SHIPPED : OrderStatus.PENDING,
        delivery_type: deliveryType,
        total_amount: product.price * 1.1,
        shipping_address: 'LINESTRING(106.7009 10.7769, 106.7015 10.7775)',
      });
    }

    const newOrders = this.orderRepo.create(ordersToInsert);
    await this.orderRepo.save(newOrders);

    console.log(
      `--- [Seed] Đã tạo đơn hàng với Product Code: ${products[0].product_code}`,
    );
  }
}
