import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cart } from 'src/modules/client/cart/cart.entity';
import { User } from 'src/modules/admin/users/user.entity';
import { CartStatus } from 'src/common/enums/cart-status.enum';

@Injectable()
export class CartSeed {
  constructor(
    @InjectRepository(Cart)
    private readonly cartRepo: Repository<Cart>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async run(): Promise<void> {
    const count = await this.cartRepo.count();
    if (count > 0) return;

    const users = await this.userRepo.find();
    if (users.length === 0) {
      console.log('Please seed Users first!');
      return;
    }

    const cartsToInsert: Partial<Cart>[] = users.map((user) => ({
      user_id: user.id,
      status: CartStatus.ACTIVE,
    }));

    const newCarts = this.cartRepo.create(cartsToInsert);
    await this.cartRepo.save(newCarts);

    console.log(`--- [Seed] Successfully created ${newCarts.length} carts.`);
  }
}
