import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { CheckoutDto } from 'src/modules/client/checkout/dto/checkout.dto';
import { Order } from 'src/modules/admin/orders/orders.entity';
import { CheckoutService } from './checkout.service';

@ApiTags('Client - Checkout')
@Controller('/client/checkout')
export class CheckoutController {
  constructor(private readonly checkoutService: CheckoutService) {}

  @Post()
  @UseGuards(AuthGuard('jwt-user'))
  @ApiOperation({ summary: 'Đặt hàng các sản phẩm đã chọn, xoá khỏi cart sau khi thành công' })
  async checkout(@CurrentUser() user: any, @Body() dto: CheckoutDto): Promise<Order> {
    return this.checkoutService.checkout(user.id, dto);
  }
}
