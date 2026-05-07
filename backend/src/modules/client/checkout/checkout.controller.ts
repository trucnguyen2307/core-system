import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { IsNotEmpty, IsString } from 'class-validator';
import { CheckoutService } from './checkout.service';
import { CheckoutDto } from './dto/checkout.dto';

class CapturePaypalOrderDto {
  @IsString()
  @IsNotEmpty()
  paypal_order_id: string;
}

@ApiTags('Client - Checkout')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt-user'))
@Controller('/client/checkout')
export class CheckoutController {
  constructor(private readonly checkoutService: CheckoutService) {}

  @Post('place-order')
  @ApiOperation({ summary: 'Đặt hàng tiền mặt' })
  placeOrder(@CurrentUser() user: any, @Body() dto: CheckoutDto) {
    return this.checkoutService.placeOrder(user.id, dto);
  }

  @Post('paypal/create-order')
  @ApiOperation({ summary: 'Tạo PayPal order, nhận paypalOrderId' })
  createPaypalOrder(@CurrentUser() user: any, @Body() dto: CheckoutDto) {
    return this.checkoutService.createPaypalOrder(user.id, dto);
  }

  @Post('paypal/capture-order')
  @ApiOperation({
    summary: 'Capture PayPal order sau khi approve và tạo đơn hàng',
  })
  capturePaypalOrder(
    @CurrentUser() user: any,
    @Body() dto: CapturePaypalOrderDto,
  ) {
    return this.checkoutService.capturePaypalOrder(
      user.id,
      dto.paypal_order_id,
    );
  }
}
