import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { CheckoutDto } from 'src/modules/client/checkout/dto/checkout.dto';
import { CheckoutService, CheckoutResponse } from './checkout.service';
import { IsNotEmpty, IsString, Length } from 'class-validator';

class VerifyPaymentOtpDto {
  @IsString()
  @IsNotEmpty()
  @Length(6, 6)
  otp: string;

  @IsString()
  @IsNotEmpty()
  bank_account: string;

  @IsString()
  @IsNotEmpty()
  bank_name: string;
}

@ApiTags('Client - Checkout')
@Controller('/client/checkout')
export class CheckoutController {
  constructor(private readonly checkoutService: CheckoutService) {}

  @Post()
  @UseGuards(AuthGuard('jwt-user'))
  @ApiOperation({ summary: 'Đặt hàng: tiền mặt hoàn tất ngay, online trả về pending + gửi OTP' })
  async checkout(
    @CurrentUser() user: any,
    @Body() dto: CheckoutDto,
  ): Promise<CheckoutResponse> {
    return this.checkoutService.checkout(user.id, dto);
  }

  @Post('verify-payment-otp')
  @UseGuards(AuthGuard('jwt-user'))
  @ApiOperation({ summary: 'Xác nhận OTP để hoàn tất thanh toán online' })
  async verifyPaymentOtp(
    @CurrentUser() user: any,
    @Body() body: VerifyPaymentOtpDto,
  ): Promise<CheckoutResponse> {
    return this.checkoutService.verifyPaymentOtp(user.id, body.otp, body.bank_account, body.bank_name);
  }
}
