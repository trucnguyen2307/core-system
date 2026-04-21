import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Body,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { Cart } from './cart.entity';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { CartsService } from './cart.service';

@ApiTags('Admin - Carts')
@Controller('/admin/cart')
export class CartController extends BaseController<
  Cart,
  CreateCartDto,
  UpdateCartDto,
  string
> {
  constructor(private readonly cartsService: CartsService) {
    super(cartsService, 'Cart');
  }

  protected getSearchFields(): (keyof Cart)[] {
    return ['user_id'];
  }

  @Post()
  @ApiOperation({ summary: 'Tạo giỏ hàng mới (kiểm tra trùng user)' })
  async create(@Body() dto: CreateCartDto): Promise<Cart> {
    return await this.cartsService.createCart(dto);
  }

  @Get('user/:user_id')
  @ApiOperation({ summary: 'Lấy giỏ hàng theo user_id' })
  async findByUser(
    @Param('user_id', ParseUUIDPipe) user_id: string,
  ): Promise<Cart> {
    return await this.cartsService.getCartByUserId(user_id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy giỏ hàng theo ID (kèm cart_items)' })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Cart> {
    return await this.cartsService.getCartById(id);
  }
}
