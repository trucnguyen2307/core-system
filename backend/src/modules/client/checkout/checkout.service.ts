import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Cart } from 'src/modules/client/cart/cart.entity';
import { CartItem } from 'src/modules/client/cart-item/cart-item.entity';
import { Order } from 'src/modules/admin/orders/orders.entity';
import { CheckoutDto } from 'src/modules/client/checkout/dto/checkout.dto';
import { CartStatus } from 'src/common/enums/cart-status.enum';
import { OrdersService } from '../orders/order.service';

@Injectable()
export class CheckoutService {
  constructor(
    @InjectRepository(Cart) private readonly cartRepo: Repository<Cart>,
    @InjectRepository(CartItem) private readonly cartItemRepo: Repository<CartItem>,
    private readonly orderService: OrdersService,
  ) {}

  async checkout(user_id: string, dto: CheckoutDto): Promise<Order> {
    const cart = await this.cartRepo.findOne({
      where: { user_id, status: CartStatus.ACTIVE },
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

    const order = await this.orderService.create(user_id, {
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
}
