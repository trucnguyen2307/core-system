import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
  Req,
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
import { Order } from '../orders/orders.entity';
import { JwtAdminAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-admin.guard';
import { DeliveryStatus } from 'src/common/enums/delivery-status';
import { PermissionGuard } from 'src/common/guard/admin/permission.guard';
import { Permissions } from 'src/common/decorators/permission.decorator';

@ApiTags('Deliveries')
@UseGuards(JwtAdminAuthGuard, PermissionGuard)
@SetMetadata('entity', 'DELIVERIES')
@Controller('/admin/deliveries')
export class DeliveryController extends BaseController<
  Delivery,
  CreateDeliveryDto,
  UpdateDeliveryDto,
  number
> {
  constructor(private readonly deliveryService: DeliveryService) {
    super(deliveryService, 'Delivery');
  }

  protected override getFindOneOptions(id: number): FindOneOptions<Delivery> {
    return {
      where: { id: id as any },
      relations: [
        'order',
        'order.user',
        'order.order_items',
        'order.order_items.product',
        'staff',
      ],
    };
  }

  protected override getFindAllOptions(): FindManyOptions<Delivery> {
    return {
      relations: {
        staff: true,
        order: {
          user: true,
        },
      },
    };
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

  /**
   * Update delivery status
   */
  @Permissions('DELIVERIES_UPDATE_STATUS')
  @Patch('status/:id')
  async updateStatus(
    @Param('id') id: number,
    @Body() body: { status: DeliveryStatus; fail_reason?: string },
    @Req() req: any,
  ) {
    const staff = req.user;
    console.log(staff);
    const { status, fail_reason } = body;

    return this.deliveryService.updateStatus(
      id,
      status,
      {
        id: staff.id,
        staff_code: staff.staff_code,
        staffName: staff.name,
      },
      fail_reason,
    );
  }
}
