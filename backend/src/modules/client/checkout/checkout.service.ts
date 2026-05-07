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

  async placeOrder(userId: string, dto: CheckoutDto): Promise<Order> {
    const paymentMethod = await this.paymentMethodRepo.findOne({
      where: { id: dto.payment_method_id },
    });
    if (!paymentMethod) throw new BadRequestException('Phương thức thanh toán không hợp lệ.');
    if (paymentMethod.code.toUpperCase() !== 'CASH')
      throw new BadRequestException('Endpoint này chỉ dành cho thanh toán tiền mặt.');

    return this.createOrder(userId, dto);
  }

  async createPaypalOrder(
    userId: string,
    dto: CheckoutDto,
  ): Promise<{ paypalOrderId: string }> {
    const [cart, deliveryMethod] = await Promise.all([
      this.cartRepo.findOne({
        where: { user_id: userId, status: CartStatus.ACTIVE },
        relations: ['cart_items'],
      }),
      this.deliveryMethodRepo.findOne({ where: { id: dto.delivery_method_id } }),
    ]);

    if (!cart) throw new NotFoundException('Bạn chưa có giỏ hàng.');
    if (!deliveryMethod) throw new BadRequestException('Phương thức vận chuyển không hợp lệ.');

    let items = cart.cart_items.filter((i) => i.product_id !== null);
    if (dto.selected_item_ids?.length) {
      items = items.filter((i) => dto.selected_item_ids!.includes(i.id));
    }
    if (!items.length) throw new BadRequestException('Không có sản phẩm nào được chọn.');

    const totalVND =
      items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0) +
      Number(deliveryMethod.price);

    const paypalOrderId = await this.paypalService.createOrder(
      this.paypalService.vndToUsd(totalVND),
    );

    this.pendingPaypal.set(paypalOrderId, {
      userId,
      dto,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    return { paypalOrderId };
  }

  async capturePaypalOrder(userId: string, paypalOrderId: string): Promise<Order> {
    const pending = this.pendingPaypal.get(paypalOrderId);
    if (!pending)
      throw new BadRequestException('Không tìm thấy thông tin đơn hàng. Vui lòng thử lại.');
    if (pending.userId !== userId)
      throw new BadRequestException('Không có quyền thực hiện thao tác này.');
    if (new Date() > pending.expiresAt) {
      this.pendingPaypal.delete(paypalOrderId);
      throw new BadRequestException('Phiên thanh toán đã hết hạn. Vui lòng đặt hàng lại.');
    }

    const captured = await this.paypalService.captureOrder(paypalOrderId);
    if (!captured) throw new BadRequestException('Thanh toán PayPal thất bại. Vui lòng thử lại.');

    this.pendingPaypal.delete(paypalOrderId);
    return this.createOrder(pending.userId, pending.dto);
  }

  private async createOrder(userId: string, dto: CheckoutDto): Promise<Order> {
    const cart = await this.cartRepo.findOne({
      where: { user_id: userId, status: CartStatus.ACTIVE },
      relations: ['cart_items'],
    });
    if (!cart) throw new NotFoundException('Bạn chưa có giỏ hàng.');

    let validItems = cart.cart_items.filter((i) => i.product_id !== null);
    if (dto.selected_item_ids?.length) {
      validItems = validItems.filter((i) => dto.selected_item_ids!.includes(i.id));
    }
    if (!validItems.length) throw new BadRequestException('Không có sản phẩm nào được chọn.');

    const order = await this.ordersService.create(userId, {
      shipping_address: dto.shipping_address,
      payment_method_id: dto.payment_method_id,
      delivery_method_id: dto.delivery_method_id,
      receiver_name: dto.receiver_name,
      receiver_phone: dto.receiver_phone,
      items: validItems.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
    });

    await this.cartItemRepo.delete({ id: In(validItems.map((i) => i.id)) });

    const hasRemaining = cart.cart_items.some((i) => !validItems.find((v) => v.id === i.id));
    if (!hasRemaining) await this.cartRepo.delete({ id: cart.id });

    return order;
  }
}
