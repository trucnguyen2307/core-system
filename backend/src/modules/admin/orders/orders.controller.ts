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
import { Permissions } from 'src/common/decorators/permission.decorator';
import { PermissionGuard } from 'src/common/guard/admin/permission.guard';
import { Public } from 'src/common/decorators/public.decorator';

@ApiTags('Orders')
@UseGuards(JwtAdminAuthGuard, PermissionGuard)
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


  @Permissions('ORDER_CONFIRM')
  @Patch('/confirm/:id')
  @ApiParam({ name: 'id', type: String })
  @ApiResponse({
    status: 200,
    description: 'Order confirmed and delivery created successfully',
  })
  async confirmOrder(@Param('id') id: string) {
    return await this.ordersService.confirmOrder(id);
  }

  @Permissions('ORDER_CANCEL')
  @Patch('/cancel/:id')
  @ApiParam({ name: 'id', type: String })
  @ApiResponse({
    status: 200,
    description: 'Order and associated delivery cancelled successfully',
  })
  async cancelOrder(@Param('id') id: string) {
    return await this.ordersService.cancelOrder(id);
  }

  @Public()
  @Get('analytics/revenue')
  async getRevenueAnalytics() {
    return await this.ordersService.getRevenueStats();
  }
}
