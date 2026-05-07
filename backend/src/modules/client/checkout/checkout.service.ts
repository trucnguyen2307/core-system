import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Cart } from 'src/modules/client/cart/cart.entity';
import { CartItem } from 'src/modules/client/cart-item/cart-item.entity';
import { Order } from 'src/modules/admin/orders/orders.entity';
import { User } from 'src/modules/admin/users/user.entity';
import { PaymentMethod } from 'src/modules/admin/payment-methods/payment-methods.entity';
import { CheckoutDto } from 'src/modules/client/checkout/dto/checkout.dto';
import { CartStatus } from 'src/common/enums/cart-status.enum';
import { OrdersService } from '../orders/order.service';
import { MailService } from 'src/modules/admin/mail/mail.service';

interface PendingCheckout {
  dto: CheckoutDto;
  expiresAt: Date;
}

export interface CheckoutResponse {
  pending: boolean;
  order?: Order;
  message?: string;
}

@Injectable()
export class CheckoutService {
  // In-memory store: userId -> pending checkout payload + OTP expiry
  private pendingCheckouts = new Map<string, PendingCheckout>();

  constructor(
    @InjectRepository(Cart) private readonly cartRepo: Repository<Cart>,
    @InjectRepository(CartItem) private readonly cartItemRepo: Repository<CartItem>,
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(PaymentMethod) private readonly paymentMethodRepo: Repository<PaymentMethod>,
    private readonly orderService: OrdersService,
    private readonly mailService: MailService,
  ) {}

  async checkout(userId: string, dto: CheckoutDto): Promise<CheckoutResponse> {
    const paymentMethod = await this.paymentMethodRepo.findOne({
      where: { id: dto.payment_method_id },
    });
    if (!paymentMethod) {
      throw new BadRequestException('Phương thức thanh toán không hợp lệ.');
    }

    const isCash = paymentMethod.code.toUpperCase() === 'CASH';

    if (isCash) {
      const order = await this.processCheckout(userId, dto);
      await this.sendConfirmationEmail(userId, order);
      return { pending: false, order };
    }

    // Online payment: generate OTP, send to user email, store pending payload
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('Người dùng không tồn tại.');

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 5 * 60 * 1000); // 5 phút

    user.otp = otp;
    user.otpExpires = otpExpires;
    await this.userRepo.save(user);

    this.pendingCheckouts.set(userId, {
      dto,
      expiresAt: otpExpires,
    });

    await this.mailService.sendPaymentOtpEmail(user.email, otp);

    return {
      pending: true,
      message: `Mã OTP đã được gửi đến email ${user.email}. Vui lòng kiểm tra và nhập mã để xác nhận thanh toán.`,
    };
  }

  async verifyPaymentOtp(userId: string, otp: string, bank_account: string, bank_name: string): Promise<CheckoutResponse> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('Người dùng không tồn tại.');

    if (!user.otp || !user.otpExpires) {
      throw new BadRequestException('Không có mã OTP nào đang chờ xác nhận.');
    }

    if (new Date() > user.otpExpires) {
      user.otp = null;
      user.otpExpires = null;
      await this.userRepo.save(user);
      this.pendingCheckouts.delete(userId);
      throw new BadRequestException('Mã OTP đã hết hạn. Vui lòng đặt hàng lại.');
    }

    if (user.otp !== otp) {
      throw new BadRequestException('Mã OTP không chính xác.');
    }

    const pending = this.pendingCheckouts.get(userId);
    if (!pending) {
      throw new BadRequestException('Không tìm thấy thông tin đơn hàng. Vui lòng đặt hàng lại.');
    }

    // Clear OTP and pending store
    user.otp = null;
    user.otpExpires = null;
    await this.userRepo.save(user);
    this.pendingCheckouts.delete(userId);

    const order = await this.processCheckout(userId, pending.dto);
    await this.sendConfirmationEmail(userId, order, user.email, { bank_account, bank_name });

    return { pending: false, order };
  }

  private async processCheckout(userId: string, dto: CheckoutDto): Promise<Order> {
    const cart = await this.cartRepo.findOne({
      where: { user_id: userId, status: CartStatus.ACTIVE },
      relations: ['cart_items'],
    });
    if (!cart) throw new NotFoundException('Bạn chưa có giỏ hàng.');

    let validItems = cart.cart_items.filter((item) => item.product_id !== null);

    if (dto.selected_item_ids?.length) {
      validItems = validItems.filter((item) =>
        dto.selected_item_ids.includes(item.id),
      );
    }

    if (!validItems.length) {
      throw new BadRequestException('Không có sản phẩm nào được chọn để thanh toán.');
    }

    const order = await this.orderService.create(userId, {
      shipping_address: dto.shipping_address,
      payment_method_id: dto.payment_method_id,
      delivery_method_id: dto.delivery_method_id,
      receiver_name: dto.receiver_name,
      receiver_phone: dto.receiver_phone,
      items: validItems.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
      })),
    });

    await this.cartItemRepo.delete({ id: In(validItems.map((i) => i.id)) });

    const hasRemaining = cart.cart_items.some(
      (item) => !validItems.some((v) => v.id === item.id),
    );
    if (!hasRemaining) {
      await this.cartRepo.delete({ id: cart.id });
    }

    return order;
  }

  private async sendConfirmationEmail(
    userId: string,
    order: Order,
    email?: string,
    bankInfo?: { bank_account: string; bank_name: string },
  ) {
    try {
      const userEmail = email ?? (await this.userRepo.findOne({ where: { id: userId } }))?.email;
      if (!userEmail) return;
      await this.mailService.sendOrderConfirmationEmail(userEmail, { ...order, ...bankInfo });
    } catch {
      // Email gửi lỗi không ảnh hưởng luồng đặt hàng
    }
  }
}
