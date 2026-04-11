import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderItem } from 'src/modules/admin/order-item/order-items.entity';
import { Order } from 'src/modules/admin/orders/orders.entity';
import { Product } from 'src/modules/admin/products/entities/product.entity';

@Injectable()
export class OrderItemSeed {
  constructor(
    @InjectRepository(OrderItem)
    private readonly orderItemRepo: Repository<OrderItem>,
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {}

  async run(): Promise<void> {
    // 1. Kiểm tra data cũ
    const count = await this.orderItemRepo.count();
    if (count > 0) return;

    // 2. Lấy danh sách Orders và Products hiện có
    const orders = await this.orderRepo.find();
    const products = await this.productRepo.find();

    if (orders.length === 0 || products.length === 0) {
      console.log(
        '⚠️ Hãy chạy OrderSeed và ProductSeed trước khi chạy OrderItemSeed!',
      );
      return;
    }

    const itemsToInsert: Partial<OrderItem>[] = [];
    for (const order of orders) {
      const numberOfItems = Math.floor(Math.random() * 3) + 1;
      const shuffledProducts = [...products].sort(() => 0.5 - Math.random());

      for (let i = 0; i < numberOfItems; i++) {
        const product = shuffledProducts[i];
        const quantity = Math.floor(Math.random() * 5) + 1;

        itemsToInsert.push({
          order_id: order.id,
          product_id: product.id,
          quantity: quantity,
          price: product.price,
          order: order,
          product: product,
        });
      }
    }
    const newItems = this.orderItemRepo.create(itemsToInsert);
    await this.orderItemRepo.save(newItems);

    console.log(
      `✅ Seed ${itemsToInsert.length} OrderItems (chi tiết đơn hàng) thành công!`,
    );
  }
}
