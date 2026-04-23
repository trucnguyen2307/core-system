import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { CartsService } from 'src/modules/admin/cart/cart.service';
import { AddToCartDto } from 'src/modules/admin/cart/dto/add-to-cart.dto';
import { CheckoutDto } from 'src/modules/admin/cart/dto/checkout.dto';
import { Cart } from 'src/modules/admin/cart/cart.entity';
import { Order } from 'src/modules/admin/orders/orders.entity';
import { PaymentMethodService } from 'src/modules/admin/payment-methods/payment-methods.service';
import { DeliveryMethodService } from 'src/modules/admin/delivery-methods/delivery-method.service';

@ApiTags('Client - Cart')
@Controller('/client/cart')
export class ClientCartController {
  constructor(
    private readonly cartsService: CartsService,
    private readonly paymentMethodService: PaymentMethodService,
    private readonly deliveryMethodService: DeliveryMethodService,
  ) {}

  @Get('my-cart')
  @UseGuards(AuthGuard('jwt-user'))
  @ApiOperation({ summary: 'Lấy giỏ hàng của tôi (client)' })
  async getMyCart(@CurrentUser() user: any): Promise<Cart> {
    return this.cartsService.getMyCart(user.id);
  }

  @Post('add')
  @UseGuards(AuthGuard('jwt-user'))
  @ApiOperation({ summary: 'Thêm sản phẩm vào giỏ hàng (client)' })
  async addToCart(@CurrentUser() user: any, @Body() dto: AddToCartDto): Promise<Cart> {
    return this.cartsService.addToCart(user.id, dto);
  }

  @Post('checkout')
  @UseGuards(AuthGuard('jwt-user'))
  @ApiOperation({ summary: 'Đặt hàng từ giỏ hàng (client)' })
  async checkout(@CurrentUser() user: any, @Body() dto: CheckoutDto): Promise<Order> {
    return this.cartsService.checkoutFromCart(user.id, dto);
  }

  @Get('payment-methods')
  @ApiOperation({ summary: 'Lấy danh sách phương thức thanh toán (public)' })
  async getPaymentMethods(@Query('page') page = 1, @Query('limit') limit = 100) {
    return this.paymentMethodService.paginate({}, +page, +limit);
  }

  @Get('delivery-methods')
  @ApiOperation({ summary: 'Lấy danh sách phương thức vận chuyển (public)' })
  async getDeliveryMethods(@Query('page') page = 1, @Query('limit') limit = 100) {
    return this.deliveryMethodService.paginate({}, +page, +limit);
  }
}
