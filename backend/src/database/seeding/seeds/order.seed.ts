import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from 'src/modules/admin/orders/orders.entity';
import { Staff } from 'src/modules/admin/staffs/staffs.entity';
import { Product } from 'src/modules/admin/products/entities/product.entity';

import { OrderStatus } from 'src/common/enums/order-status.enum';
import { DeliveryType } from 'src/common/enums/delivery-type.enum';
import { User } from 'src/modules/admin/users/user.entity';

@Injectable()
export class OrderSeed {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(Staff)
    private readonly staffRepo: Repository<Staff>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async run(): Promise<void> {
    const count = await this.orderRepo.count();
    if (count > 0) return;

    // 1. Lấy Staff
    const staff = await this.staffRepo.findOne({
      where: { email: 'staff1@gmail.com' },
    });
    const staffId = staff ? staff.id : null;

    // 2. Lấy danh sách Users thực tế đã seed
    const users = await this.userRepo.find();
    if (users.length === 0) {
      console.log('⚠️ Hãy seed Users trước!');
      return;
    }

    // 3. Lấy danh sách Products
    const products = await this.productRepo.find();
    if (products.length === 0) {
      console.log('⚠️ Hãy seed Products trước!');
      return;
    }

    const ordersToInsert: Partial<Order>[] = [];

    for (let i = 0; i < products.length; i++) {
      const product = products[i];

      // Chọn ngẫu nhiên một User từ danh sách đã có thay vì dùng dummy ID
      const randomUser = users[i % users.length];

      const deliveryValue = i % 2 === 0 ? '1' : '2';
      const deliveryType =
        i % 2 === 0 ? DeliveryType.STANDARD : DeliveryType.EXPRESS;
      const productCodePart = product.product_code;
      const randomOrderNum = Math.floor(
        10000000 + Math.random() * 90000000,
      ).toString();
      const orderCode = `${deliveryValue}${productCodePart}${randomOrderNum}`;

      ordersToInsert.push({
        order_code: orderCode,
        user_id: randomUser.id, // 👈 Dùng ID thật từ Database
        staff_id: staffId,
        status: i === 0 ? OrderStatus.SHIPPED : OrderStatus.PENDING,
        delivery_type: deliveryType,
        total_amount: Number(product.price) * 1.1,
        shipping_address: '123 Main St, City, Country',
      });
    }

    const newOrders = this.orderRepo.create(ordersToInsert);
    await this.orderRepo.save(newOrders);

    console.log(`--- [Seed] Created ${newOrders.length} orders successfully.`);
  }
}
