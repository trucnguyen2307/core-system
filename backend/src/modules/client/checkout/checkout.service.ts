import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { Cart } from 'src/modules/client/cart/cart.entity';
import { CartItem } from 'src/modules/client/cart-item/cart-item.entity';
import { Product } from 'src/modules/admin/products/entities/product.entity';
import { Order } from 'src/modules/admin/orders/orders.entity';
import { OrderItem } from 'src/modules/admin/order-item/order-items.entity';
import { PaymentMethod } from 'src/modules/admin/payment-methods/payment-methods.entity';
import { DeliveryMethod } from 'src/modules/admin/delivery-methods/delivery-method.entity';
import { CheckoutDto } from 'src/modules/client/checkout/dto/checkout.dto';
import { CartStatus } from 'src/common/enums/cart-status.enum';
import { OrderStatus } from 'src/common/enums/order-status.enum';
import { OrderItemStatus } from 'src/common/enums/oder-item-status.enum';

@Injectable()
export class CheckoutService {
  constructor(
    @InjectRepository(Cart) private readonly cartRepo: Repository<Cart>,
    @InjectRepository(CartItem) private readonly cartItemRepo: Repository<CartItem>,
    @InjectRepository(Product) private readonly productRepo: Repository<Product>,
    @InjectRepository(Order) private readonly orderRepo: Repository<Order>,
    @InjectRepository(PaymentMethod) private readonly paymentMethodRepo: Repository<PaymentMethod>,
    @InjectRepository(DeliveryMethod) private readonly deliveryMethodRepo: Repository<DeliveryMethod>,
    private readonly dataSource: DataSource,
  ) {}

  async checkout(user_id: string, dto: CheckoutDto): Promise<Order> {
    const cart = await this.cartRepo.findOne({
      where: { user_id, status: CartStatus.ACTIVE },
      relations: ['cart_items'],
    });
    if (!cart) throw new NotFoundException('Bạn chưa có giỏ hàng.');

    // Lọc các item hợp lệ (product chưa bị xoá)
    let validItems = cart.cart_items.filter((item) => item.product_id !== null);

    // Nếu có chọn sản phẩm cụ thể thì chỉ checkout những cái được chọn
    if (dto.selected_item_ids?.length) {
      validItems = validItems.filter((item) => dto.selected_item_ids.includes(item.id));
    }

    if (!validItems.length) {
      throw new BadRequestException('Không có sản phẩm nào được chọn để thanh toán.');
    }

    const paymentMethod = await this.paymentMethodRepo.findOne({
      where: { id: dto.payment_method_id, is_active: true },
    });
    if (!paymentMethod) throw new NotFoundException('Phương thức thanh toán không hợp lệ.');

    const deliveryMethod = await this.deliveryMethodRepo.findOne({
      where: { id: dto.delivery_method_id, is_active: true },
    });
    if (!deliveryMethod) throw new NotFoundException('Phương thức vận chuyển không hợp lệ.');

    const productIds = validItems.map((item) => item.product_id);
    const products = await this.productRepo.find({ where: { id: In(productIds) } });
    const productMap = new Map(products.map((p) => [p.id, p]));

    for (const item of validItems) {
      const product = productMap.get(item.product_id);
      if (!product || !product.isActive) {
        throw new BadRequestException(`Sản phẩm ID ${item.product_id} không còn bán.`);
      }
      if (product.stock < item.quantity) {
        throw new BadRequestException(
          `Sản phẩm "${product.name}" chỉ còn ${product.stock} trong kho.`,
        );
      }
    }

    const subtotal = validItems.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
    const delivery_price = Number(deliveryMethod.price);
    const total_amount = +(subtotal + delivery_price).toFixed(2);

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const order = queryRunner.manager.create(Order, {
        user_id,
        order_code: this.generateOrderCode(),
        shipping_address: dto.shipping_address,
        receiver_name: dto.receiver_name ?? null,
        receiver_phone: dto.receiver_phone ?? null,
        delivery_method_id: dto.delivery_method_id,
        delivery_price,
        payment_method_id: dto.payment_method_id,
        total_amount,
        status: OrderStatus.PENDING,
      });
      const savedOrder = await queryRunner.manager.save(Order, order);

      for (const item of validItems) {
        await queryRunner.manager.save(
          OrderItem,
          queryRunner.manager.create(OrderItem, {
            order_id: savedOrder.id,
            product_id: item.product_id,
            quantity: item.quantity,
            price: Number(item.price),
            status: OrderItemStatus.PENDING,
          }),
        );
        await queryRunner.manager.decrement(Product, { id: item.product_id }, 'stock', item.quantity);
      }

      // Xoá các cart_item đã checkout
      await queryRunner.manager.delete(CartItem, { id: In(validItems.map((i) => i.id)) });

      // Nếu không còn item nào trong cart thì xoá luôn cart
      const remaining = cart.cart_items.filter(
        (item) => !validItems.some((v) => v.id === item.id),
      );
      if (remaining.length === 0) {
        await queryRunner.manager.delete(Cart, { id: cart.id });
      }

      await queryRunner.commitTransaction();

      return this.orderRepo.findOne({
        where: { id: savedOrder.id },
        relations: ['order_items', 'order_items.product', 'payment_method', 'delivery_method'],
      });
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  private generateOrderCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = 'ORD';
    for (let i = 0; i < 13; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return code;
  }
}
