import { Controller, SetMetadata, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { PaymentMethod } from './payment-methods.entity';
import { CreatePaymentMethodDto } from './dto/CreatePaymentMethodDto';
import { UpdatePaymentMethodDto } from './dto/UpdatePaymentMethodDto';
import { PaymentMethodService } from './payment-methods.service';
import { JwtAdminAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-admin.guard';
import { PermissionGuard } from 'src/common/guard/admin/permission.guard';

@ApiTags('Payment Methods')
@UseGuards(JwtAdminAuthGuard, PermissionGuard)
@SetMetadata('entity', 'PAYMENT_METHOD')
@Controller('/admin/payment-methods')
export class PaymentMethodController extends BaseController<
  PaymentMethod,
  CreatePaymentMethodDto,
  UpdatePaymentMethodDto,
  number
> {
  constructor(private readonly paymentMethodService: PaymentMethodService) {
    super(paymentMethodService, 'Delivery Method');
  }
}
