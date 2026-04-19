import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { OrdersService } from './order.service';
import { CreateOrderDto } from './dto/CreateOrderDto';

@ApiTags('Client Orders')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  async createOrder(@Req() req, @Body() dto: CreateOrderDto) {
    const userId = req.user.id;

    return this.ordersService.create(userId, dto);
  }
}
