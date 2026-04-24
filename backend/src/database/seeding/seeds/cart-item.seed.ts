import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CartItem } from 'src/modules/client/cart-item/cart-item.entity';
import { Product } from 'src/modules/admin/products/entities/product.entity';
import { Cart } from 'src/modules/client/cart/cart.entity';

@Injectable()
export class CartItemSeed {
  constructor(
    @InjectRepository(CartItem)
    private readonly cartItemRepo: Repository<CartItem>,

    @InjectRepository(Cart)
    private readonly cartRepo: Repository<Cart>,

    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {}

  /**
   * Runs the seeding logic for cart items
   */
  async run(): Promise<void> {
    const count = await this.cartItemRepo.count();
    if (count > 0) return;

    const carts = await this.cartRepo.find();
    const products = await this.productRepo.find();

    if (carts.length === 0 || products.length === 0) {
      console.log(
        '⚠️ Please run CartSeed and ProductSeed before running CartItemSeed!',
      );
      return;
    }

    const itemsToInsert: Partial<CartItem>[] = [];

    for (const cart of carts) {
      const numberOfItems = Math.floor(Math.random() * 3) + 1;
      const shuffledProducts = [...products].sort(() => 0.5 - Math.random());

      for (let i = 0; i < numberOfItems; i++) {
        const product = shuffledProducts[i];

        itemsToInsert.push({
          cart_id: cart.id,
          product_id: product.id,
          quantity: Math.floor(Math.random() * 5) + 1, // Random quantity from 1 to 5
          price: product.price, // Mapping price from product to fix ER_NO_DEFAULT_FOR_FIELD
          cart: cart,
          product: product,
        });
      }
    }

    const newItems = this.cartItemRepo.create(itemsToInsert);
    await this.cartItemRepo.save(newItems);

    console.log(
      `✅ Seeded ${newItems.length} CartItems successfully!`,
    );
  }
}