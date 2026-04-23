import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from 'src/common/base/base.service';
import { CartItem } from './cart-item.entity';
import { CreateCartItemDto } from './dto/create-cart-item.dto';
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
    return await this.cartItemRepo.find({
      where: { cart_id },
      relations: ['product'],
    });
  }

  async getItemById(id: string): Promise<CartItem> {
    const item = await this.cartItemRepo.findOne({
      where: { id },
      relations: ['product', 'cart'],
    });

    if (!item) {
      throw new NotFoundException(`Không tìm thấy cart item ID: ${id}.`);
    }

    return item;
  }

  async createItem(dto: CreateCartItemDto): Promise<CartItem> {
    const existing = await this.cartItemRepo.findOne({
      where: { cart_id: dto.cart_id, product_id: dto.product_id },
    });

    if (existing) {
      throw new BadRequestException(
        `Sản phẩm ID ${dto.product_id} đã có trong giỏ hàng. Dùng update để thay đổi số lượng.`,
      );
    }

    return await this.create(dto);
  }

  async updateItem(id: string, dto: UpdateCartItemDto): Promise<CartItem> {
    return await this.update(id, dto);
  }

  async removeItem(id: string): Promise<{ id: string; deleted: boolean }> {
    const result = await this.delete(id);
    return { id, deleted: !!result.hardDeleted };
  }

  async removeNullProductItems(cart_id: string): Promise<void> {
    await this.cartItemRepo
      .createQueryBuilder()
      .delete()
      .where('cart_id = :cart_id AND product_id IS NULL', { cart_id })
      .execute();
  }
}
