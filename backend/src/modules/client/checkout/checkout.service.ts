import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Cart } from 'src/modules/client/cart/cart.entity';
import { CartItem } from 'src/modules/client/cart-item/cart-item.entity';
import { PaymentMethod } from 'src/modules/admin/payment-methods/payment-methods.entity';
import { DeliveryMethod } from 'src/modules/admin/delivery-methods/delivery-method.entity';
import { Order } from 'src/modules/admin/orders/orders.entity';
import { CartStatus } from 'src/common/enums/cart-status.enum';
import { OrdersService } from '../orders/order.service';
import { PaypalService } from './paypal.service';
import { CheckoutDto } from './dto/checkout.dto';

interface PendingPaypalCheckout {
  userId: string;
  dto: CheckoutDto;
  expiresAt: Date;
}

@Injectable()
export class CheckoutService {
  private readonly pendingPaypal = new Map<string, PendingPaypalCheckout>();

  constructor(
    @InjectRepository(Cart) private readonly cartRepo: Repository<Cart>,
    @InjectRepository(CartItem) private readonly cartItemRepo: Repository<CartItem>,
    @InjectRepository(PaymentMethod) private readonly paymentMethodRepo: Repository<PaymentMethod>,
    @InjectRepository(DeliveryMethod) private readonly deliveryMethodRepo: Repository<DeliveryMethod>,
    private readonly ordersService: OrdersService,
    private readonly paypalService: PaypalService,
  ) {}

  /** Place a cash order — validates that the payment method is CASH */
  async placeOrder(userId: string, dto: CheckoutDto): Promise<Order> {
    const paymentMethod = await this.paymentMethodRepo.findOne({
      where: { id: dto.payment_method_id },
    });
    if (!paymentMethod) throw new BadRequestException('Invalid payment method.');
    if (paymentMethod.code.toUpperCase() !== 'CASH')
      throw new BadRequestException('This endpoint is for cash payments only.');

    return this.createOrder(userId, dto);
  }

  /** Create a PayPal order on PayPal's side and store the pending checkout in memory */
  async createPaypalOrder(
    userId: string,
    dto: CheckoutDto,
  ): Promise<{ paypalOrderId: string }> {
    const [cart, deliveryMethod] = await Promise.all([
      this.cartRepo.findOne({
        where: { user_id: userId, status: CartStatus.ACTIVE },
        relations: ['cart_items', 'cart_items.product'],
      }),
      this.deliveryMethodRepo.findOne({ where: { id: dto.delivery_method_id } }),
    ]);

    if (!cart) throw new NotFoundException('Cart not found.');
    if (!deliveryMethod) throw new BadRequestException('Invalid delivery method.');

    let items = cart.cart_items.filter((i) => i.product_id !== null);
    if (dto.selected_item_ids?.length) {
      items = items.filter((i) => dto.selected_item_ids!.includes(i.id));
    }
    if (!items.length) throw new BadRequestException('No items selected for checkout.');

    const paypalOrderId = await this.paypalService.createOrder({
      items: items.map((item) => ({
        name: item.product?.name ?? `Product #${item.product_id}`,
        quantity: item.quantity,
        unitAmountVnd: Number(item.price),
      })),
      shippingAmountVnd: Number(deliveryMethod.price),
    });

    this.pendingPaypal.set(paypalOrderId, {
      userId,
      dto,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    return { paypalOrderId };
  }

  /** Capture an approved PayPal order and create the system order */
  async capturePaypalOrder(userId: string, paypalOrderId: string): Promise<Order> {
    const pending = this.pendingPaypal.get(paypalOrderId);
    if (!pending)
      throw new BadRequestException('Pending checkout not found. Please try again.');
    if (pending.userId !== userId)
      throw new BadRequestException('Unauthorized action.');
    if (new Date() > pending.expiresAt) {
      this.pendingPaypal.delete(paypalOrderId);
      throw new BadRequestException('Checkout session expired. Please place the order again.');
    }

    const captured = await this.paypalService.captureOrder(paypalOrderId);
    if (!captured) throw new BadRequestException('PayPal payment capture failed. Please try again.');

    this.pendingPaypal.delete(paypalOrderId);
    return this.createOrder(pending.userId, pending.dto, paypalOrderId);
  }

  /** Build and persist the order, clear the cart, and record the payment atomically */
  private async createOrder(
    userId: string,
    dto: CheckoutDto,
    transaction_code?: string,
  ): Promise<Order> {
    const cart = await this.cartRepo.findOne({
      where: { user_id: userId, status: CartStatus.ACTIVE },
      relations: ['cart_items'],
    });
    if (!cart) throw new NotFoundException('Cart not found.');

    let validItems = cart.cart_items.filter((i) => i.product_id !== null);
    if (dto.selected_item_ids?.length) {
      validItems = validItems.filter((i) => dto.selected_item_ids!.includes(i.id));
    }
    if (!validItems.length) throw new BadRequestException('No items selected for checkout.');

    const order = await this.ordersService.create(userId, {
      shipping_address: dto.shipping_address,
      payment_method_id: dto.payment_method_id,
      delivery_method_id: dto.delivery_method_id,
      receiver_name: dto.receiver_name,
      receiver_phone: dto.receiver_phone,
      items: validItems.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
      transaction_code,
    });

    await this.cartItemRepo.delete({ id: In(validItems.map((i) => i.id)) });

    const hasRemaining = cart.cart_items.some((i) => !validItems.find((v) => v.id === i.id));
    if (!hasRemaining) await this.cartRepo.delete({ id: cart.id });

    return order;
  }
}
