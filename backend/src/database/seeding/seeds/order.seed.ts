import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Order } from 'src/modules/admin/orders/orders.entity';
import { Product } from 'src/modules/admin/products/entities/product.entity';
import { User } from 'src/modules/admin/users/user.entity';
import { DeliveryMethod } from 'src/modules/admin/delivery-methods/delivery-method.entity';

import { OrderStatus } from 'src/common/enums/order-status.enum';
import { PaymentMethod } from 'src/modules/admin/payment-methods/payment-methods.entity';

@Injectable()
export class OrderSeed {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,

    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,

    @InjectRepository(DeliveryMethod)
    private readonly deliveryMethodRepo: Repository<DeliveryMethod>,

    @InjectRepository(PaymentMethod)
    private readonly paymentMethodRepo: Repository<PaymentMethod>,
  ) {}

  async run(): Promise<void> {
    const count = await this.orderRepo.count();
    if (count > 0) return;

    const users = await this.userRepo.find();
    if (users.length === 0) {
      console.log('⚠️ Hãy seed Users trước!');
      return;
    }

    const products = await this.productRepo.find();
    if (products.length === 0) {
      console.log('⚠️ Hãy seed Products trước!');
      return;
    }

    const deliveryMethods = await this.deliveryMethodRepo.find();
    if (deliveryMethods.length === 0) {
      console.log('⚠️ Hãy seed Delivery Methods trước!');
      return;
    }

    const paymentMethods = await this.paymentMethodRepo.find();
    if (paymentMethods.length === 0) {
      console.log('⚠️ Hãy seed Payment Methods trước!');
      return;
    }

    const ordersToInsert: Partial<Order>[] = [];

    for (let i = 0; i < products.length; i++) {
      const product = products[i];
      const randomUser = users[i % users.length];

      const deliveryMethod = deliveryMethods[i % deliveryMethods.length];
      const paymentMethod = paymentMethods[i % paymentMethods.length];

      const deliveryValue = deliveryMethod.id.toString().padStart(1, '0');
      const productCodePart = product.product_code;

      const randomOrderNum = Math.floor(
        10000000 + Math.random() * 90000000,
      ).toString();

      const orderCode = `${deliveryValue}${productCodePart}${randomOrderNum}`;

      const productPrice = Number(product.price);
      const deliveryPrice = Number(deliveryMethod.price);

      ordersToInsert.push({
        order_code: orderCode,
        user_id: randomUser.id,
        status: i === 0 ? OrderStatus.SHIPPED : OrderStatus.PENDING,
        delivery_method_id: deliveryMethod.id,
        delivery_price: deliveryPrice,
        payment_method_id: paymentMethod.id,
        total_amount: productPrice + deliveryPrice,
        shipping_address: randomUser.address || 'Địa chỉ mặc định hệ thống',
      });
    }

    const newOrders = this.orderRepo.create(ordersToInsert);
    await this.orderRepo.save(newOrders);

    console.log(`--- [Seed] Đã tạo ${newOrders.length} đơn hàng thành công.`);
  }
}
