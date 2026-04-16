// src/modules/admin/orders/orders.controller.ts
import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Put,
  SetMetadata,
} from '@nestjs/common';
import {
  ApiBody,
  ApiResponse,
  ApiTags,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { Order } from './orders.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrdersService } from './orders.service';
import { OrderStatus } from 'src/common/enums/order-status.enum';
import { FindManyOptions, FindOneOptions } from 'typeorm';

@ApiTags('Orders')
@SetMetadata('entity', 'ORDER')
@Controller('/admin/orders')
export class OrdersController extends BaseController<
  Order,
  CreateOrderDto,
  UpdateOrderDto,
  string
> {
  constructor(private readonly ordersService: OrdersService) {
    super(ordersService, 'Order');
  }

  protected override getSearchFields(): (keyof Order)[] {
    return ['order_code', 'shipping_address'];
  }

  @Post()
  @ApiBody({ type: CreateOrderDto })
  @ApiResponse({
    status: 201,
    description: 'Order created with unique 16-digit code',
  })
  protected override getFindAllOptions(): FindManyOptions<Order> {
    return { relations: { order_items: true, staff: true, user: true } };
  }

  protected override getFindOneOptions(id: string): FindOneOptions<Order> {
    return {
      where: { id: id as any },
      relations: ['staff', 'user', 'order_items', 'order_items.product'],
    };
  }

  @Get(':id')
  @ApiParam({ name: 'id', type: String, description: 'ID của đơn hàng' })
  override async findOne(@Param('id') id: string): Promise<any> {
    // Gọi getFindOneOptions để lấy cấu hình relations đầy đủ
    const options = this.getFindOneOptions(id);
    const order = await this.service.findOne(options);

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return { data: order };
  }

  override async create(@Body() dto: CreateOrderDto) {
    return await this.ordersService.createOrder(dto);
  }

  @Put(':id')
  @ApiBody({ type: UpdateOrderDto })
  override async update(@Param('id') id: string, @Body() dto: UpdateOrderDto) {
    return await this.ordersService.updateOrder(id, dto);
  }

  @Patch(':id/status')
  @ApiParam({ name: 'id', type: String, description: 'ID của đơn hàng' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: Object.values(OrderStatus) },
      },
    },
  })
  async updateStatus(
    @Param('id') id: string,
    @Body('status') status: OrderStatus,
  ) {
    return await this.ordersService.updateStatus(id, status);
  }
}
