import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Cart } from './cart.entity';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { CartsService } from './cart.service';
import { JwtAdmin } from '../auth/strategies/jwt.strategy';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { CheckoutDto } from './dto/checkout.dto';
import { Order } from '../orders/orders.entity';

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

  @Post('checkout')
  @UseGuards(AuthGuard('jwt-admin'))
  @ApiOperation({ summary: 'Đặt hàng từ giỏ hàng (bắt buộc chọn PTTT và PTVC)' })
  async checkout(
    @CurrentUser() user: JwtAdmin,
    @Body() dto: CheckoutDto,
  ): Promise<Order> {
    return this.cartsService.checkoutFromCart(user.id, dto);
  }

  @Post('add')
  @UseGuards(AuthGuard('jwt-admin'))
  @ApiOperation({ summary: 'Thêm sản phẩm vào giỏ hàng' })
  async addToCart(
    @CurrentUser() user: JwtAdmin,
    @Body() dto: AddToCartDto,
  ): Promise<Cart> {
    return await this.cartsService.addToCart(user.id, dto);
  }

  @Get('my-cart')
  @UseGuards(AuthGuard('jwt-admin'))
  @ApiOperation({ summary: 'Lấy giỏ hàng của tôi' })
  async getMyCart(@CurrentUser() user: JwtAdmin): Promise<Cart> {
    return await this.cartsService.getMyCart(user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Tạo giỏ hàng mới (admin)' })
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
  @ApiOperation({ summary: 'Lấy giỏ hàng theo ID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Cart> {
    return await this.cartsService.getCartById(id);
  }
}
