import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from 'src/common/base/base.service';
import { CartItem } from './cart-item.entity';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@Injectable()
export class CartItemService extends BaseService<CartItem> {
  constructor(
    @InjectRepository(CartItem)
    private readonly cartItemRepo: Repository<CartItem>,
  ) {
    super(cartItemRepo);
  }

  async getItemsByCartId(cart_id: string): Promise<CartItem[]> {
    return this.cartItemRepo.find({ where: { cart_id }, relations: ['product'] });
  }

  async getItemById(id: string): Promise<CartItem> {
    const item = await this.cartItemRepo.findOne({
      where: { id },
      relations: ['product', 'cart'],
    });
    if (!item) throw new NotFoundException(`Không tìm thấy cart item ID: ${id}.`);
    return item;
  }

  async updateItem(id: string, dto: UpdateCartItemDto): Promise<CartItem> {
    return this.update(id, dto);
  }

  async removeItem(id: string): Promise<{ id: string; deleted: boolean }> {
    const result = await this.delete(id);
    return { id, deleted: !!result.hardDeleted };
  }
}
