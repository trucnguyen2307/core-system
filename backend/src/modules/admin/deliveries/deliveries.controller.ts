import {
  BadRequestException,
  Controller,
  Get,
  Query,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { FindManyOptions, FindOneOptions } from 'typeorm';
import { Delivery } from './deliveries.entity';
import { CreateDeliveryDto } from './dto/CreateDeliveryDto';
import { UpdateDeliveryDto } from './dto/UpdateDeliveryDto';
import { DeliveryService } from './deliveries.service';
import { OrdersService } from '../orders/orders.service';
import { OrderStatus } from 'src/common/enums/order-status.enum';
import { Order } from '../orders/orders.entity';
import { JwtAdminAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-admin.guard';

@ApiTags('Deliveries')
@UseGuards(JwtAdminAuthGuard)
@SetMetadata('entity', 'DELIVERIES')
@Controller('/admin/deliverires')
export class DeliveryController extends BaseController<
  Delivery,
  CreateDeliveryDto,
  UpdateDeliveryDto,
  number
> {
  constructor(
    private readonly deliveryService: DeliveryService,
    private readonly ordersService: OrdersService,
  ) {
    super(deliveryService, 'Delivery');
  }

  protected override getFindAllOptions(): FindManyOptions<Delivery> {
    return { relations: { staff: true, order: true } };
  }

  protected getOrderSearchFields(): (keyof Order)[] {
    return ['order_code', 'shipping_address'];
  }

  /**
   * Configure relations for fetching multiple orders.
   */
  protected getOrderFindAllOptions(): FindManyOptions<Order> {
    return {
      relations: {
        order_items: true,
        user: true,
        deliveries: true,
      },
    };
  }

  @Get('order-pending')
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({
    name: 'orderBy',
    required: false,
    type: String,
    example: '[{"createdAt":"DESC"},{"id":"ASC"}]',
  })
  async findOrderPending(@Query() query: any) {
    const { page = 1, limit = 10, search, orderBy, ...filters } = query;

    let parsedOrderBy;

    try {
      parsedOrderBy = orderBy ? JSON.parse(orderBy) : undefined;
    } catch (e) {
      throw new BadRequestException('OrderBy must be valid JSON array');
    }

    const mergedFilters = {
      ...filters,
      status: OrderStatus.PENDING,
    };

    return await this.ordersService.paginate(
      this.getOrderFindAllOptions(),
      page,
      limit,
      search,
      this.getOrderSearchFields(),
      mergedFilters,
      parsedOrderBy,
    );
  }
}
