// src/modules/admin/orders/orders.controller.ts
import {
  Body,
  Controller,
  Get,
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
import { FindManyOptions } from 'typeorm';

@ApiTags('Orders')
@SetMetadata('entity', 'ORDER')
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

  override async create(@Body() dto: CreateOrderDto) {
    return await this.ordersService.createOrder(dto);
  }

  @Get(':id')
  @ApiParam({ name: 'id', type: String, description: 'ID của đơn hàng' })
  override async findOne(@Param('id') id: string): Promise<any> {
    const order = await this.ordersService.findOne({
      where: { id: id as any },
      relations: ['order_items', 'order_items.product'],
    });
    return { data: order };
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
