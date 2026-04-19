import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import { ApiBody, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { OrderStatus } from 'src/common/enums/order-status.enum';
import { JwtAdminAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-admin.guard';
import { FindManyOptions, FindOneOptions } from 'typeorm';
import { UpdateOrderDto } from './dto/update-order.dto';
import { Order } from './orders.entity';
import { OrdersService } from './orders.service';

@ApiTags('Orders')
@UseGuards(JwtAdminAuthGuard)
@SetMetadata('entity', 'ORDER')
@Controller('/admin/orders')
export class OrdersController extends BaseController<
  Order,
  any,
  UpdateOrderDto,
  string
> {
  constructor(private readonly ordersService: OrdersService) {
    super(ordersService, 'Order');
  }

  protected override getSearchFields(): (keyof Order)[] {
    return ['order_code', 'shipping_address'];
  }

  protected override getFindAllOptions(): FindManyOptions<Order> {
    return {
      relations: {
        order_items: true,
        user: true,
        deliveries: true,
      },
    };
  }

  protected override getFindOneOptions(id: string): FindOneOptions<Order> {
    return {
      where: { id: id as any },
      relations: ['user', 'order_items', 'order_items.product', 'deliveries'],
    };
  }

  @Get(':id')
  @ApiParam({ name: 'id', type: String })
  override async findOne(@Param('id') id: string): Promise<any> {
    const options = this.getFindOneOptions(id);
    const order = await this.service.findOne(options);

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return { data: order };
  }

  /**
   * Update the status of an order.
   */
  @Patch('/update-status/:id')
  @ApiParam({ name: 'id', type: String })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: Object.values(OrderStatus),
          example: OrderStatus.PROCESSING,
        },
      },
      required: ['status'],
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Order status updated successfully',
  })
  async updateStatus(
    @Param('id') id: string,
    @Body('status') status: OrderStatus,
  ) {
    return await this.ordersService.updateStatus(id, status);
  }
}
