import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';

import { OrdersService } from './order.service';
import { CreateOrderDto } from './dto/CreateOrderDto';
import { JwtUserAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-client.guard';

@ApiTags('Client Orders')
@ApiBearerAuth()
@UseGuards(JwtUserAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  async createOrder(@Req() req, @Body() dto: CreateOrderDto) {
    const userId = req.user.id;

    return this.ordersService.create(userId, dto);
  }

  @Get('my-orders')
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'search', required: false })
  async getMyOrders(
    @Req() req,
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('search') search?: string,
  ) {
    const userId = req.user.id;

    return this.ordersService.paginate(
      Number(page),
      Number(limit),
      search,
      ['order_code'],
      {
        user_id: userId,
      },
    );
  }
}
