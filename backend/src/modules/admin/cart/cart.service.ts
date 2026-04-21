import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from 'src/common/base/base.service';
import { Cart } from './cart.entity';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';

@Injectable()
export class CartsService extends BaseService<Cart> {
  constructor(
    @InjectRepository(Cart)
    private readonly cartRepo: Repository<Cart>,
  ) {
    super(cartRepo);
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

    return await this.create(dto);
  }

  async getCartById(id: string): Promise<Cart> {
    const cart = await this.cartRepo.findOne({
      where: { id },
      relations: ['cart_items', 'cart_items.product', 'user'],
    });

    if (!cart) {
      throw new NotFoundException(`Không tìm thấy giỏ hàng ID: ${id}.`);
    }

    return cart;
  }

  async getCartByUserId(user_id: string): Promise<Cart> {
    const cart = await this.cartRepo.findOne({
      where: { user_id },
      relations: ['cart_items', 'cart_items.product', 'user'],
    });

    if (!cart) {
      throw new NotFoundException(
        `Không tìm thấy giỏ hàng của người dùng ID: ${user_id}.`,
      );
    }

    return cart;
  }

  async getAllCarts(page = 1, limit = 10) {
    return await this.paginate(
      { relations: ['cart_items', 'user'] },
      page,
      limit,
    );
  }

  async updateCart(id: string, dto: UpdateCartDto): Promise<Cart> {
    return await this.update(id, dto);
  }

  async deleteCart(id: string): Promise<{ id: string; deleted: boolean }> {
    const result = await this.delete(id);
    return { id, deleted: !!result.hardDeleted };
  }
}
