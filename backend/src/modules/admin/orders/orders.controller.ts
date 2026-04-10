// src/modules/admin/orders/orders.controller.ts
import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { ApiBody, ApiResponse, ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { Order } from './orders.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrdersService } from './orders.service';

@ApiTags('Orders')
@ApiBearerAuth() // Yêu cầu có token đăng nhập
@Controller('/admin/orders') // Ở đây có thể dùng đường dẫn public cho User, không nhất thiết phải admin
export class OrdersController extends BaseController<
  Order,
  CreateOrderDto,
  UpdateOrderDto,
  string // id là bigint nên truyền dạng string
> {
  constructor(private readonly ordersService: OrdersService) {
    super(ordersService, 'Order');
  }

  @Post()
  @ApiBody({ type: CreateOrderDto })
  @ApiResponse({
    status: 201,
    description: 'Order created with unique 16-digit code',
  })
  override async create(@Body() dto: CreateOrderDto) {
    return await this.ordersService.createOrder(dto);
  }

  @Put(':id')
  @ApiBody({ type: UpdateOrderDto })
  override async update(@Param('id') id: string, @Body() dto: UpdateOrderDto) {
    return await this.ordersService.updateOrder(id, dto);
  }
}
