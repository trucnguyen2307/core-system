import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import { ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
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

  @Patch('/confirm/:id')
  @ApiParam({ name: 'id', type: String })
  @ApiResponse({
    status: 200,
    description: 'Order confirmed and delivery created successfully',
  })
  async confirmOrder(@Param('id') id: string) {
    return await this.ordersService.confirmOrder(id);
  }

  @Patch('/cancel/:id')
  @ApiParam({ name: 'id', type: String })
  @ApiResponse({
    status: 200,
    description: 'Order and associated delivery cancelled successfully',
  })
  async cancelOrder(@Param('id') id: string) {
    return await this.ordersService.cancelOrder(id);
  }

  @Get('analytics/revenue')
async getRevenueAnalytics() {
  return await this.ordersService.getRevenueStats();
}
}
