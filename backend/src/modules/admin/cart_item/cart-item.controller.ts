import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { CartItem } from './cart-item.entity';
import { CartItemService } from './cart-item.service';
import { CreateCartItemDto } from './dto/create-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@ApiTags('Admin - Cart Items')
@Controller('/admin/cart-item')
export class CartItemController extends BaseController<
  CartItem,
  CreateCartItemDto,
  UpdateCartItemDto,
  string
> {
  constructor(private readonly cartItemService: CartItemService) {
    super(cartItemService, 'CartItem');
  }

  @Post()
  @ApiOperation({ summary: 'Thêm item vào giỏ hàng (admin)' })
  async create(@Body() dto: CreateCartItemDto): Promise<CartItem> {
    return await this.cartItemService.createItem(dto);
  }

  @Get('cart/:cart_id')
  @ApiOperation({ summary: 'Lấy tất cả items theo cart_id' })
  async findByCart(
    @Param('cart_id', ParseUUIDPipe) cart_id: string,
  ): Promise<CartItem[]> {
    return await this.cartItemService.getItemsByCartId(cart_id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy cart item theo ID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<CartItem> {
    return await this.cartItemService.getItemById(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Cập nhật số lượng / giá cart item' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCartItemDto,
  ): Promise<CartItem> {
    return await this.cartItemService.updateItem(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa item khỏi giỏ hàng' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ id: string; deleted: boolean }> {
    return await this.cartItemService.removeItem(id);
  }
}
