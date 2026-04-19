// src/modules/admin/orders/orders.controller.ts
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Put,
  Query,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBody,
  ApiResponse,
  ApiTags,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { Order } from './orders.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrdersService } from './orders.service';
import { OrderStatus } from 'src/common/enums/order-status.enum';
import { FindManyOptions, FindOneOptions } from 'typeorm';
import { JwtAdminAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-admin.guard';

@ApiTags('Orders')
@UseGuards(JwtAdminAuthGuard)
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

  /**
   * Define searchable fields for order queries.
   */
  protected override getSearchFields(): (keyof Order)[] {
    return ['order_code', 'shipping_address'];
  }

  /**
   * Configure relations for fetching multiple orders.
   */
  protected override getFindAllOptions(): FindManyOptions<Order> {
    return {
      relations: {
        order_items: true,
        user: true,
        deliveries: true,
      },
    };
  }

  /**
   * Configure relations for fetching a single order by ID.
   */
  protected override getFindOneOptions(id: string): FindOneOptions<Order> {
    return {
      where: { id: id as any },
      relations: ['user', 'order_items', 'order_items.product', 'deliveries'],
    };
  }

  /**
   * Retrieve a single order with full relations.
   */
  @Get(':id')
  @ApiParam({ name: 'id', type: String, description: 'Order ID' })
  override async findOne(@Param('id') id: string): Promise<any> {
    const options = this.getFindOneOptions(id);
    const order = await this.service.findOne(options);

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return { data: order };
  }

  /**
   * Create a new order.
   */
  @Post()
  @ApiBody({ type: CreateOrderDto })
  @ApiResponse({
    status: 201,
    description: 'Order created with unique code',
  })
  override async create(@Body() dto: CreateOrderDto) {
    return await this.ordersService.createOrder(dto);
  }

  /**
   * Update order information by ID.
   */
  @Put(':id')
  @ApiBody({ type: UpdateOrderDto })
  override async update(@Param('id') id: string, @Body() dto: UpdateOrderDto) {
    return await this.ordersService.updateOrder(id, dto);
  }

  /**
   * Update the status of an order.
   */
  @Patch(':id/status')
  @ApiParam({ name: 'id', type: String, description: 'Order ID' })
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
