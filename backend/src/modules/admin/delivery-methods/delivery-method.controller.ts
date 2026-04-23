import { Controller, SetMetadata, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { FindManyOptions, FindOneOptions } from 'typeorm';
import { Order } from '../orders/orders.entity';
import { DeliveryMethod } from './delivery-method.entity';
import { CreateDeliveryMethodDto } from './dto/CreateDeliveryMethodDto';
import { UpdateDeliveryMethodDto } from './dto/UpdateDeliveryMethodDto';
import { DeliveryMethodService } from './delivery-method.service';
import { JwtAdminAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-admin.guard';
import { PermissionGuard } from 'src/common/guard/admin/permission.guard';

@ApiTags('Delivery Methods')
@UseGuards(JwtAdminAuthGuard, PermissionGuard)
@SetMetadata('entity', 'DELIVERY_METHOD')
@Controller('/admin/delivery-methods')
export class DeliveryMethodController extends BaseController<
  DeliveryMethod,
  CreateDeliveryMethodDto,
  UpdateDeliveryMethodDto,
  number
> {
  constructor(private readonly deliveryMethodService: DeliveryMethodService) {
    super(deliveryMethodService, 'Delivery Method');
  }
}
