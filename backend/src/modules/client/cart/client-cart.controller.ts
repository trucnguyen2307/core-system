import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { AddToCartDto } from 'src/modules/client/cart/dto/add-to-cart.dto';
import { Cart } from 'src/modules/client/cart/cart.entity';
import { PaymentMethodService } from 'src/modules/admin/payment-methods/payment-methods.service';
import { DeliveryMethodService } from 'src/modules/admin/delivery-methods/delivery-method.service';
import { ClientCartService } from './cart.service';
import { JwtUserAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-client.guard';

@ApiTags('Client - Cart')
@Controller('/client/cart')
export class ClientCartController {
  constructor(
    private readonly clientCartService: ClientCartService,
    private readonly paymentMethodService: PaymentMethodService,
    private readonly deliveryMethodService: DeliveryMethodService,
  ) {}

  @Get('my-cart')
  @UseGuards(JwtUserAuthGuard)
  @ApiOperation({ summary: 'Lấy giỏ hàng của tôi' })
  async getMyCart(@CurrentUser() user: any): Promise<Cart> {
    return this.clientCartService.getMyCart(user.id);
  }

  @Post('add')
  @UseGuards(JwtUserAuthGuard)
  @ApiOperation({ summary: 'Thêm sản phẩm vào giỏ hàng (phải đăng nhập)' })
  async addToCart(
    @CurrentUser() user: any,
    @Body() dto: AddToCartDto,
  ): Promise<Cart> {
    return this.clientCartService.addToCart(user.id, dto);
  }

  @Get('payment-methods')
  @ApiOperation({ summary: 'Lấy danh sách phương thức thanh toán (public)' })
  async getPaymentMethods(
    @Query('page') page = 1,
    @Query('limit') limit = 100,
  ) {
    return this.paymentMethodService.paginate({}, +page, +limit);
  }

  @Get('delivery-methods')
  @ApiOperation({ summary: 'Lấy danh sách phương thức vận chuyển (public)' })
  async getDeliveryMethods(
    @Query('page') page = 1,
    @Query('limit') limit = 100,
  ) {
    return this.deliveryMethodService.paginate({}, +page, +limit);
  }
}
