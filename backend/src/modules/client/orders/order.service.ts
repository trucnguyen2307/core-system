import { Injectable, BadRequestException } from '@nestjs/common';
import {
  DataSource,
  In,
  Repository,
  FindManyOptions,
  FindOptionsWhere,
  ILike,
} from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

import { Order } from 'src/modules/admin/orders/orders.entity';
import { Product } from 'src/modules/admin/products/entities/product.entity';
import { OrderItem } from 'src/modules/admin/order-item/order-items.entity';
import { DeliveryMethod } from 'src/modules/admin/delivery-methods/delivery-method.entity';
import { OrderStatus } from 'src/common/enums/order-status.enum';
import { PaymentMethod } from 'src/modules/admin/payment-methods/payment-methods.entity';
import { Payment } from 'src/modules/admin/payment/payment.entity';
import { PaymentStatus } from 'src/common/enums/payment-status.enum';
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

    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,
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

  private async loadAndLockProducts(productIds: number[], queryRunner) {
    return queryRunner.manager.find(Product, {
      where: { id: In(productIds) },
      lock: { mode: 'pessimistic_write' },
    });
  }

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

  private decreaseStock(products: Product[], items: CreateOrderDto['items']) {
    const map = new Map(products.map((p) => [p.id, p]));

    for (const item of items) {
      const product = map.get(item.product_id);
      product.stock -= item.quantity;
    }
  }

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

      await queryRunner.manager.save(order);

      const paymentStatus =
        paymentMethod.code.toUpperCase() === 'CASH'
          ? PaymentStatus.PENDING
          : PaymentStatus.SUCCESS;

      const payment = this.paymentRepository.create({
        order_id: order.id,
        payment_method_id: paymentMethod.id,
        status: paymentStatus,
        amount: totalAmount,
        transaction_code: dto.transaction_code ?? order.order_code,
      });

      await queryRunner.manager.save(payment);

      await queryRunner.commitTransaction();

      return this.orderRepository.findOne({
        where: { id: order.id },
        relations: [
          'order_items',
          'order_items.product',
          'payment_method',
          'delivery_method',
        ],
      });
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async paginate(
    page = 1,
    limit = 10,
    search?: string,
    searchFields: (keyof Order)[] = [],
    filters: Record<string, any> = {},
    orderBy?: Partial<Record<keyof Order, 'ASC' | 'DESC'>>[],
  ) {
    page = Number(page);
    limit = Number(limit);

    if (page < 1) {
      throw new BadRequestException('Page must be >= 1');
    }

    if (limit < 1 || limit > 1000) {
      throw new BadRequestException('Limit must be between 1 and 1000');
    }

    let where: FindOptionsWhere<Order>[] = [];

    const filterCondition = this.applyFilters(filters);
    const searchConditions = this.applySearch(search, searchFields);

    if (searchConditions) {
      where = searchConditions.map((s) => ({
        ...s,
        ...filterCondition,
      }));
    } else {
      where = [filterCondition];
    }

    let order: any = {};

    if (orderBy && orderBy.length > 0) {
      for (const item of orderBy) {
        Object.assign(order, item);
      }
    } else {
      order.createdAt = 'DESC';
    }

    const [data, total] = await this.orderRepository.findAndCount({
      where,
      order,
      skip: (page - 1) * limit,
      take: limit,
      relations: ['order_items', 'deliveries'],
    });

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  private applyFilters(filters: Record<string, any>): FindOptionsWhere<Order> {
    const condition: any = {};

    Object.keys(filters).forEach((key) => {
      const value = filters[key];
      if (value !== undefined && value !== null && value !== '') {
        condition[key] = value;
      }
    });

    return condition;
  }

  private applySearch(
    search?: string,
    searchFields: (keyof Order)[] = [],
  ): FindOptionsWhere<Order>[] | null {
    if (!search || searchFields.length === 0) return null;

    return searchFields.map((field) => ({
      [field]: ILike(`%${search}%`),
    })) as FindOptionsWhere<Order>[];
  }

  async findMyOrders(userId: string, page = 1, limit = 10, search?: string) {
    return this.paginate(
      page,
      limit,
      search,
      ['order_code'],
      { user_id: userId },
      [{ createdAt: 'DESC' }],
    );
  }

  async findMyOrderById(userId: string, orderId: string) {
    const order = await this.orderRepository.findOne({
      where: { id: orderId, user_id: userId },
      relations: [
        'order_items',
        'order_items.product',
        'order_items.refunds',
        'order_items.feedbacks',
        'deliveries',
      ],
    });

    if (!order) {
      throw new BadRequestException('Order not found');
    }

    return order;
  }
}
