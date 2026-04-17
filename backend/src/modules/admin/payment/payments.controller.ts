import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  Res,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { Response } from 'express';

@ApiTags('Payments')
@Controller('/admin/payments')
export class PaymentsController {
  constructor(private readonly service: PaymentsService) {}

  @Post()
  create(@Body() dto: CreatePaymentDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll(@Query() query: any) {
    return this.service.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePaymentDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }

  @Post('momo')
  createMomoPayment(@Body() dto: CreatePaymentDto) {
    return this.service.createMomoPayment(dto);
  }
  @Post('momo/ipn')
  handleMomoIpn(@Body() body: any) {
    return this.service.handleMomoIpn(body);
  }

  @Get('momo/redirect')
  handleMomoRedirect(@Query() query: any, @Res() res: Response) {
    const { orderId, resultCode } = query;
    const frontendUrl = process.env.FRONTEND_URL;
    const status = resultCode === '0' ? 'success' : 'failed';
    return res.redirect(
      `${frontendUrl}/payment/result?orderId=${orderId}&status=${status}`,
    );
  }
}
