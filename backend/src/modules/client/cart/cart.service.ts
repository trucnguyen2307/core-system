import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cart } from 'src/modules/client/cart/cart.entity';
import { CartItem } from 'src/modules/client/cart-item/cart-item.entity';
import { Product } from 'src/modules/admin/products/entities/product.entity';
import { AddToCartDto } from 'src/modules/client/cart/dto/add-to-cart.dto';
import { CartStatus } from 'src/common/enums/cart-status.enum';

@Injectable()
export class ClientCartService {
  constructor(
    @InjectRepository(Cart) private readonly cartRepo: Repository<Cart>,
    @InjectRepository(CartItem) private readonly cartItemRepo: Repository<CartItem>,
    @InjectRepository(Product) private readonly productRepo: Repository<Product>,
  ) {}

  async getMyCart(user_id: string): Promise<Cart> {
    const cart = await this.cartRepo.findOne({
      where: { user_id, status: CartStatus.ACTIVE },
      relations: ['cart_items', 'cart_items.product'],
    });
    if (!cart) throw new NotFoundException('Bạn chưa có giỏ hàng.');

    // Xoá các item có product bị xoá
    const nullItems = cart.cart_items.filter((item) => item.product_id === null);
    if (nullItems.length) {
      await this.cartItemRepo.remove(nullItems);
      cart.cart_items = cart.cart_items.filter((item) => item.product_id !== null);
    }
    return cart;
  }

  async addToCart(user_id: string, dto: AddToCartDto): Promise<Cart> {
    const product = await this.productRepo.findOne({
      where: { id: dto.product_id, isActive: true },
    });
    if (!product) throw new NotFoundException(`Sản phẩm ID ${dto.product_id} không tồn tại.`);
    if (product.stock < 1) throw new BadRequestException(`Sản phẩm "${product.name}" đã hết hàng.`);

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
      await this.cartItemRepo
        .createQueryBuilder()
        .delete()
        .where('cart_id = :cart_id AND product_id IS NULL', { cart_id: cart.id })
        .execute();
      cart.cart_items = cart.cart_items.filter((item) => item.product_id !== null);
    }

    const existingItem = cart.cart_items.find((item) => item.product_id === dto.product_id);

    if (existingItem) {
      // TH2: Sản phẩm đã có -> cộng thêm quantity
      const newQty = existingItem.quantity + dto.quantity;
      if (product.stock < newQty) {
        throw new BadRequestException(
          `"${product.name}" chỉ còn ${product.stock} trong kho, giỏ hàng đã có ${existingItem.quantity}.`,
        );
      }
      existingItem.quantity = newQty;
      existingItem.price = product.price;
      await this.cartItemRepo.save(existingItem);
    } else {
      // TH3: Sản phẩm chưa có -> thêm mới
      if (product.stock < dto.quantity) {
        throw new BadRequestException(`"${product.name}" chỉ còn ${product.stock} trong kho.`);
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
}
