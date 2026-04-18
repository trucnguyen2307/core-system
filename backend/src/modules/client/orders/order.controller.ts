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
} from '@nestjs/common';
import {
  ApiBody,
  ApiResponse,
  ApiTags,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { OrderStatus } from 'src/common/enums/order-status.enum';
import { FindManyOptions, FindOneOptions } from 'typeorm';
import {
  IStaffInfo,
  StaffInfo,
} from 'src/common/decorators/staff-info.decorator';
import { Order } from 'src/modules/admin/orders/orders.entity';
import { CreateOrderDto } from 'src/modules/admin/orders/dto/create-order.dto';
import { UpdateOrderDto } from 'src/modules/admin/orders/dto/update-order.dto';
import { OrdersService } from './order.service';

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

  
}
