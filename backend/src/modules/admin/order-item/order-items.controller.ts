import { Controller } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { OrderItem } from './order-items.entity';
import { OrderItemsService } from './order-items.service';
import { CreateOrderItemDto } from './dto/create-order-items.dto';
import { UpdateOrderItemDto } from './dto/update-order-items.dto';

@ApiTags('Order Items')
@ApiBearerAuth()
@Controller('/admin/order-items')
export class OrderItemsController extends BaseController<
  OrderItem,
  CreateOrderItemDto,
  UpdateOrderItemDto,
  string // id là bigint nên truyền dạng string
> {
  constructor(private readonly orderItemsService: OrderItemsService) {
    super(orderItemsService, 'Order Item');
  }
}
