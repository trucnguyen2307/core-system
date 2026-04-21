import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from 'src/modules/admin/users/user.entity';
import { Payment } from 'src/modules/admin/payment/payment.entity';
import { Cart } from 'src/modules/admin/cart/cart.entity';

@Injectable()
export class CartSeed {
  constructor(
    @InjectRepository(Cart)
    private readonly cartRepo: Repository<Cart>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,

    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
  ) {}

  async run(): Promise<void> {
    const count = await this.cartRepo.count();
    if (count > 0) return;

    const users = await this.userRepo.find();
    if (users.length === 0) {
      console.log('⚠️ Hãy seed Users trước!');
      return;
    }

    const payments = await this.paymentRepo.find();
    if (payments.length === 0) {
      console.log('⚠️ Hãy seed Payments trước!');
      return;
    }

    const cartsToInsert: Partial<Cart>[] = [];

    for (let i = 0; i < users.length; i++) {
      const user = users[i];
      const payment = payments[i % payments.length];

      cartsToInsert.push({
        user_id: user.id,
        payment_id: payment.id,
        quantity: Math.floor(1 + Math.random() * 5), // random 1–5
      });
    }

    const newCarts = this.cartRepo.create(cartsToInsert);
    await this.cartRepo.save(newCarts);

    console.log(`--- [Seed] Đã tạo ${newCarts.length} giỏ hàng thành công.`);
  }
}
