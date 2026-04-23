import { Controller, SetMetadata, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { OrderItem } from './order-items.entity';
import { OrderItemsService } from './order-items.service';
import { CreateOrderItemDto } from './dto/create-order-items.dto';
import { UpdateOrderItemDto } from './dto/update-order-items.dto';
import { FindManyOptions, FindOneOptions } from 'typeorm';
import { Order } from '../orders/orders.entity';
import { JwtAdminAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-admin.guard';
import { PermissionGuard } from 'src/common/guard/admin/permission.guard';

@ApiTags('Order Items')
@UseGuards(JwtAdminAuthGuard, PermissionGuard)
@SetMetadata('entity', 'ORDER_ITEM')
@Controller('/admin/order-items')
export class OrderItemsController extends BaseController<
  OrderItem,
  CreateOrderItemDto,
  UpdateOrderItemDto,
  number
> {
  constructor(private readonly orderItemsService: OrderItemsService) {
    super(orderItemsService, 'Order Item');
  }

  protected override getFindAllOptions(): FindManyOptions<OrderItem> {
    return { relations: { product: true } };
  }
}
