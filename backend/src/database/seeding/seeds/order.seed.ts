import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from 'src/modules/admin/orders/orders.entity';
import { Product } from 'src/modules/admin/products/entities/product.entity';
import { User } from 'src/modules/admin/users/user.entity';

import { DeliveryMethod } from 'src/modules/admin/delivery-methods/delivery-method.entity';

import { PaymentMethod } from 'src/modules/admin/payment-methods/payment-methods.entity';

import { Payment } from 'src/modules/admin/payment/payment.entity';
import { OrderItem } from 'src/modules/admin/order-item/order-items.entity';
import { OrderStatus } from 'src/common/enums/order-status.enum';
import { PaymentStatus } from 'src/common/enums/payment-status.enum';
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
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
  ) {}

  async run(): Promise<void> {
    const count = await this.orderRepo.count();
    if (count > 0) return;
    // Lấy dữ liệu mẫu từ các bảng liên quan
    const [users, products, deliveryMethods, paymentMethods] =
      await Promise.all([
        this.userRepo.find(),
        this.productRepo.find(),
        this.deliveryMethodRepo.find(),
        this.paymentMethodRepo.find(),
      ]);
    if (
      !users.length ||
      !products.length ||
      !deliveryMethods.length ||
      !paymentMethods.length
    ) {
      console.log(
        '--- [Seed Error] Vui lòng seed User, Product,DeliveryMethod và PaymentMethod trước!',
      );
      return;
    }
    console.log(`--- [Seed] Bắt đầu tạo 20 đơn hàng mẫu...`);
    for (let i = 0; i < 20; i++) {
      const randomUser = users[Math.floor(Math.random() * users.length)];
      const deliveryMethod =
        deliveryMethods[Math.floor(Math.random() * deliveryMethods.length)];
      const paymentMethod =
        paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
      const randomProductForCode =
        products[Math.floor(Math.random() * products.length)];
      // 1. Logic tạo Order Code (Đảm bảo đúng 16 ký tự)
      // Cấu trúc: [1 kí tự Delivery] + [7 kí tự ProductCode] + [6 kí tựYYMMDD] + [2 kí tự Random]
      const deliveryPart = deliveryMethod.id.toString().slice(0, 1);
      const productPart = (randomProductForCode.product_code || '0000000')
        .slice(0, 7)
        .padStart(7, '0');
      const now = new Date();
      const datePart =
        now.getFullYear().toString().slice(2) +
        (now.getMonth() + 1).toString().padStart(2, '0') +
        now.getDate().toString().padStart(2, '0');
      const randomPart = Math.floor(10 + Math.random() * 90).toString();
      const orderCode = `${deliveryPart}${productPart}${datePart}${randomPart}`;
      // 2. Chọn ngẫu nhiên 1-4 sản phẩm cho đơn hàng
      const orderItemsData: Partial<OrderItem>[] = [];
      let itemsSubtotal = 0;

      const numItems = Math.floor(Math.random() * 4) + 1;
      const shuffled = [...products].sort(() => 0.5 - Math.random());
      const selectedProducts = shuffled.slice(0, numItems);
      selectedProducts.forEach((product) => {
        const qty = Math.floor(Math.random() * 3) + 1;
        const price = Number(product.price);
        itemsSubtotal += price * qty;
        orderItemsData.push({
          product_id: product.id,
          quantity: qty,
          price: price,
        });
      });
      const deliveryPrice = Number(deliveryMethod.price);
      const totalAmount = itemsSubtotal + deliveryPrice;
      // 3. Khởi tạo và lưu Order (Cascade sẽ tự lưu OrderItems)
      const newOrder = this.orderRepo.create({
        order_code: orderCode,
        user_id: randomUser.id,
        status: i % 4 === 0 ? OrderStatus.SHIPPED : OrderStatus.PENDING,
        delivery_method_id: deliveryMethod.id,
        delivery_price: deliveryPrice,
        payment_method_id: paymentMethod.id,
        total_amount: totalAmount,
        shipping_address: randomUser.address || 'Địa chỉ mặc định hệ thống',
        order_items: orderItemsData as OrderItem[],
      });
      const savedOrder = await this.orderRepo.save(newOrder);
      // 4. Tạo bản ghi thanh toán (Payment) tương ứng
      const payment = this.paymentRepo.create({
        order_id: savedOrder.id,
        payment_method_id: paymentMethod.id,
        amount: totalAmount,
        transaction_code: `TXN${Math.random().toString(36).toUpperCase().substring(2, 10)}`,
        status:
          savedOrder.status === OrderStatus.SHIPPED
            ? PaymentStatus.PENDING
            : PaymentStatus.PENDING,
      });
      await this.paymentRepo.save(payment);
    }
    console.log(`--- [Seed] Hoàn tất Seed Orders, Items và Payments.`);
  }
}
