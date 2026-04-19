import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';

import { Order } from 'src/modules/admin/orders/orders.entity';
import { Product } from 'src/modules/admin/products/entities/product.entity';
import { OrderItem } from 'src/modules/admin/order-item/order-items.entity';
import { DeliveryMethod } from 'src/modules/admin/delivery-methods/delivery-method.entity';
import { OrderStatus } from 'src/common/enums/order-status.enum';
import { PaymentMethod } from 'src/modules/admin/payment-methods/payment-methods.entity';
import { CreateOrderDto } from './dto/CreateOrderDto';

@Injectable()
export class OrdersService {
  constructor(
    private readonly dataSource: DataSource,

    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,

    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,

    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,

    @InjectRepository(DeliveryMethod)
    private readonly deliveryMethodRepository: Repository<DeliveryMethod>,

    @InjectRepository(PaymentMethod)
    private readonly paymentMethodRepository: Repository<PaymentMethod>,
  ) {}

  private generateOrderCode(
    deliveryMethodId: number,
    productCode: string,
  ): string {
    const deliveryPart = deliveryMethodId.toString().padStart(1, '0');
    const productPart = productCode.padStart(7, '0');

    const now = new Date();

    const datePart =
      now.getFullYear().toString().slice(2) +
      (now.getMonth() + 1).toString().padStart(2, '0') +
      now.getDate().toString().padStart(2, '0');

    const randomPart = Math.floor(100 + Math.random() * 900).toString();

    const lastPart = (datePart + randomPart).padEnd(8, '0').slice(0, 8);

    return `${deliveryPart}${productPart}${lastPart}`;
  }

  /**
   * Load products with pessimistic lock to prevent overselling
   */
  private async loadAndLockProducts(
    productIds: number[],
    queryRunner,
  ): Promise<Product[]> {
    return queryRunner.manager.find(Product, {
      where: { id: In(productIds) },
      lock: { mode: 'pessimistic_write' },
    });
  }

  /**
   * Validate product stock availability
   */
  private validateStock(products: Product[], items: CreateOrderDto['items']) {
    const map = new Map(products.map((p) => [p.id, p]));

    for (const item of items) {
      const product = map.get(item.product_id);

      if (!product) {
        throw new BadRequestException(`Product ${item.product_id} not found`);
      }

      if (product.stock < item.quantity) {
        throw new BadRequestException(
          `Product ${product.name} is out of stock`,
        );
      }
    }
  }

  /**
   * Calculate total amount based on DB price
   */
  private calculateTotal(
    products: Product[],
    items: CreateOrderDto['items'],
    deliveryPrice: number,
  ): number {
    const map = new Map(products.map((p) => [p.id, p]));

    let total = deliveryPrice;

    for (const item of items) {
      const product = map.get(item.product_id);
      total += Number(product.price) * item.quantity;
    }

    return total;
  }

  /**
   * Decrease product stock
   */
  private decreaseStock(products: Product[], items: CreateOrderDto['items']) {
    const map = new Map(products.map((p) => [p.id, p]));

    for (const item of items) {
      const product = map.get(item.product_id);
      product.stock -= item.quantity;
    }
  }

  /**
   * Build order items from product data
   */
  private buildOrderItems(
    products: Product[],
    items: CreateOrderDto['items'],
  ): OrderItem[] {
    const map = new Map(products.map((p) => [p.id, p]));

    return items.map((item) => {
      const product = map.get(item.product_id);

      return this.orderItemRepository.create({
        product_id: product.id,
        quantity: item.quantity,
        price: product.price,
      });
    });
  }

  async create(userId: string, dto: CreateOrderDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const deliveryMethod = await this.deliveryMethodRepository.findOne({
        where: { id: dto.delivery_method_id },
      });
      if (!deliveryMethod) {
        throw new BadRequestException('Delivery method not found');
      }

      const paymentMethod = await this.paymentMethodRepository.findOne({
        where: { id: dto.payment_method_id },
      });
      if (!paymentMethod) {
        throw new BadRequestException('Payment method not found');
      }

      const productIds = dto.items.map((i) => i.product_id);

      const products = await this.loadAndLockProducts(productIds, queryRunner);

      this.validateStock(products, dto.items);

      const totalAmount = this.calculateTotal(
        products,
        dto.items,
        Number(deliveryMethod.price),
      );

      this.decreaseStock(products, dto.items);

      await queryRunner.manager.save(products);

      const orderItems = this.buildOrderItems(products, dto.items);

      const orderCode = this.generateOrderCode(
        deliveryMethod.id,
        products[0].product_code,
      );

      const order = this.orderRepository.create({
        order_code: orderCode,
        user_id: userId,
        delivery_method_id: deliveryMethod.id,
        delivery_price: Number(deliveryMethod.price),
        payment_method_id: paymentMethod.id,
        shipping_address: dto.shipping_address,
        receiver_name: dto.receiver_name,
        receiver_phone: dto.receiver_phone,
        status: OrderStatus.PENDING,
        total_amount: totalAmount,
        order_items: orderItems,
      });

      const savedOrder = await queryRunner.manager.save(order);

      await queryRunner.commitTransaction();
      return savedOrder;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
