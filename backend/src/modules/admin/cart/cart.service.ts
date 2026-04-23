import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { BaseService } from 'src/common/base/base.service';
import { Cart } from './cart.entity';
import { CartItem } from '../cart_item/cart-item.entity';
import { Product } from '../products/entities/product.entity';
import { Order } from '../orders/orders.entity';
import { OrderItem } from '../order-item/order-items.entity';
import { PaymentMethod } from '../payment-methods/payment-methods.entity';
import { DeliveryMethod } from '../delivery-methods/delivery-method.entity';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { CheckoutDto } from './dto/checkout.dto';
import { CartStatus } from 'src/common/enums/cart-status.enum';
import { OrderStatus } from 'src/common/enums/order-status.enum';
import { OrderItemStatus } from 'src/common/enums/oder-item-status.enum';

@Injectable()
export class CartsService extends BaseService<Cart> {
  constructor(
    @InjectRepository(Cart)
    private readonly cartRepo: Repository<Cart>,

    @InjectRepository(CartItem)
    private readonly cartItemRepo: Repository<CartItem>,

    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,

    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,

    @InjectRepository(PaymentMethod)
    private readonly paymentMethodRepo: Repository<PaymentMethod>,

    @InjectRepository(DeliveryMethod)
    private readonly deliveryMethodRepo: Repository<DeliveryMethod>,

    private readonly dataSource: DataSource,
  ) {
    super(cartRepo);
  }

  // ─── ADD TO CART ────────────────────────────────────────────────────────────

  async addToCart(user_id: string, dto: AddToCartDto): Promise<Cart> {
    const product = await this.productRepo.findOne({
      where: { id: dto.product_id, isActive: true },
    });

    if (!product) {
      throw new NotFoundException(
        `Sản phẩm ID ${dto.product_id} không tồn tại hoặc đã ngừng bán.`,
      );
    }

    if (product.stock < 1) {
      throw new BadRequestException(`Sản phẩm "${product.name}" đã hết hàng.`);
    }

    // TH1: Chưa có giỏ hàng -> tạo mới
    let cart = await this.cartRepo.findOne({
      where: { user_id, status: CartStatus.ACTIVE },
      relations: ['cart_items'],
    });

    if (!cart) {
      cart = await this.cartRepo.save(
        this.cartRepo.create({ user_id, status: CartStatus.ACTIVE }),
      );
      cart.cart_items = [];
    } else {
      // Dọn sạch các cart_item có product bị xoá (product_id SET NULL)
      await this.cartItemRepo
        .createQueryBuilder()
        .delete()
        .where('cart_id = :cart_id AND product_id IS NULL', {
          cart_id: cart.id,
        })
        .execute();
      cart.cart_items = cart.cart_items.filter(
        (item) => item.product_id !== null,
      );
    }

    const existingItem = cart.cart_items.find(
      (item) => item.product_id === dto.product_id,
    );

    if (existingItem) {
      // TH2: Sản phẩm đã có -> cộng thêm quantity
      const newQuantity = existingItem.quantity + dto.quantity;

      if (product.stock < newQuantity) {
        throw new BadRequestException(
          `Sản phẩm "${product.name}" chỉ còn ${product.stock} trong kho, ` +
            `hiện giỏ hàng đã có ${existingItem.quantity}.`,
        );
      }

      existingItem.quantity = newQuantity;
      existingItem.price = product.price;
      await this.cartItemRepo.save(existingItem);
    } else {
      // TH3: Sản phẩm chưa có -> thêm mới
      if (product.stock < dto.quantity) {
        throw new BadRequestException(
          `Sản phẩm "${product.name}" chỉ còn ${product.stock} trong kho.`,
        );
      }

      await this.cartItemRepo.save(
        this.cartItemRepo.create({
          cart_id: cart.id,
          product_id: dto.product_id,
          quantity: dto.quantity,
          price: product.price,
        }),
      );
    }

    return this.cartRepo.findOne({
      where: { id: cart.id },
      relations: ['cart_items', 'cart_items.product'],
    });
  }

  // ─── CHECKOUT ───────────────────────────────────────────────────────────────

  async checkoutFromCart(user_id: string, dto: CheckoutDto): Promise<Order> {
    // Lấy giỏ hàng đang active
    const cart = await this.cartRepo.findOne({
      where: { user_id, status: CartStatus.ACTIVE },
      relations: ['cart_items'],
    });

    if (!cart) throw new NotFoundException('Bạn chưa có giỏ hàng.');

    const validItems = cart.cart_items.filter(
      (item) => item.product_id !== null,
    );
    if (validItems.length === 0)
      throw new BadRequestException('Giỏ hàng trống hoặc tất cả sản phẩm đã bị xoá.');

    // Kiểm tra phương thức thanh toán
    const paymentMethod = await this.paymentMethodRepo.findOne({
      where: { id: dto.payment_method_id, is_active: true },
    });
    if (!paymentMethod)
      throw new NotFoundException(
        `Phương thức thanh toán ID ${dto.payment_method_id} không tồn tại hoặc không hoạt động.`,
      );

    // Kiểm tra phương thức vận chuyển
    const deliveryMethod = await this.deliveryMethodRepo.findOne({
      where: { id: dto.delivery_method_id, is_active: true },
    });
    if (!deliveryMethod)
      throw new NotFoundException(
        `Phương thức vận chuyển ID ${dto.delivery_method_id} không tồn tại hoặc không hoạt động.`,
      );

    // Kiểm tra tồn kho cho từng sản phẩm
    const productIds = validItems.map((item) => item.product_id);
    const products = await this.productRepo.find({
      where: { id: In(productIds) },
    });
    const productMap = new Map(products.map((p) => [p.id, p]));

    for (const item of validItems) {
      const product = productMap.get(item.product_id);
      if (!product || !product.isActive) {
        throw new BadRequestException(
          `Sản phẩm ID ${item.product_id} không còn bán. Vui lòng xoá khỏi giỏ và thử lại.`,
        );
      }
      if (product.stock < item.quantity) {
        throw new BadRequestException(
          `Sản phẩm "${product.name}" chỉ còn ${product.stock} trong kho, bạn đang đặt ${item.quantity}.`,
        );
      }
    }

    // Tính tổng tiền
    const subtotal = validItems.reduce(
      (sum, item) => sum + Number(item.price) * item.quantity,
      0,
    );
    const delivery_price = Number(deliveryMethod.price);
    const total_amount = +(subtotal + delivery_price).toFixed(2);

    // Transaction: tạo order + order_items + giảm stock + đổi trạng thái cart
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
        const orderItem = queryRunner.manager.create(OrderItem, {
          order_id: savedOrder.id,
          product_id: item.product_id,
          quantity: item.quantity,
          price: Number(item.price),
          status: OrderItemStatus.PENDING,
        });
        await queryRunner.manager.save(OrderItem, orderItem);

        // Giảm tồn kho
        await queryRunner.manager.decrement(
          Product,
          { id: item.product_id },
          'stock',
          item.quantity,
        );
      }

      // Đánh dấu giỏ hàng đã thanh toán
      await queryRunner.manager.update(
        Cart,
        { id: cart.id },
        { status: CartStatus.CHECKED_OUT },
      );

      await queryRunner.commitTransaction();

      return this.orderRepo.findOne({
        where: { id: savedOrder.id },
        relations: [
          'order_items',
          'order_items.product',
          'payment_method',
          'delivery_method',
          'user',
        ],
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
    for (let i = 0; i < 13; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code; // luôn đúng 16 ký tự (khớp char(16) trong DB)
  }

  // ─── GET ────────────────────────────────────────────────────────────────────

  async getMyCart(user_id: string): Promise<Cart> {
    const cart = await this.cartRepo.findOne({
      where: { user_id, status: CartStatus.ACTIVE },
      relations: ['cart_items', 'cart_items.product'],
    });

    if (!cart) throw new NotFoundException('Bạn chưa có giỏ hàng.');

    // Xoá các item có product đã bị xoá
    const nullItems = cart.cart_items.filter((item) => item.product_id === null);
    if (nullItems.length > 0) {
      await this.cartItemRepo.remove(nullItems);
      cart.cart_items = cart.cart_items.filter(
        (item) => item.product_id !== null,
      );
    }

    return cart;
  }

  async createCart(dto: CreateCartDto): Promise<Cart> {
    const existing = await this.cartRepo.findOne({
      where: { user_id: dto.user_id },
    });

    if (existing) {
      throw new BadRequestException(
        `Người dùng này đã có giỏ hàng (ID: ${existing.id}).`,
      );
    }

    return this.create(dto);
  }

  async getCartById(id: string): Promise<Cart> {
    const cart = await this.cartRepo.findOne({
      where: { id },
      relations: ['cart_items', 'cart_items.product', 'user'],
    });

    if (!cart) throw new NotFoundException(`Không tìm thấy giỏ hàng ID: ${id}.`);

    return cart;
  }

  async getCartByUserId(user_id: string): Promise<Cart> {
    const cart = await this.cartRepo.findOne({
      where: { user_id },
      relations: ['cart_items', 'cart_items.product', 'user'],
    });

    if (!cart)
      throw new NotFoundException(
        `Không tìm thấy giỏ hàng của người dùng ID: ${user_id}.`,
      );

    return cart;
  }

  async getAllCarts(page = 1, limit = 10) {
    return this.paginate({ relations: ['cart_items', 'user'] }, page, limit);
  }

  async updateCart(id: string, dto: UpdateCartDto): Promise<Cart> {
    return this.update(id, dto);
  }

  async deleteCart(id: string): Promise<{ id: string; deleted: boolean }> {
    const result = await this.delete(id);
    return { id, deleted: !!result.hardDeleted };
  }
}
