import { Body, Controller, Post, SetMetadata, UseGuards } from '@nestjs/common';
import { ApiBody, ApiTags } from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import type { FindManyOptions, FindOneOptions } from 'typeorm';
import { JwtAdminAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-admin.guard';
import { PermissionGuard } from 'src/common/guard/admin/permission.guard';
import { Permissions } from 'src/common/decorators/permission.decorator';
import { PaymentRefund } from './payment-refund.entity';
import { PaymentRefundService } from './payment-refund.service';

@ApiTags('Payment Refunds')
@UseGuards(JwtAdminAuthGuard, PermissionGuard)
@SetMetadata('entity', 'PAYMENT_REFUND')
@Controller('admin/payment-refunds')
export class PaymentRefundsController extends BaseController<
  PaymentRefund,
  any,
  any,
  number
> {
  constructor(private readonly paymentRefundService: PaymentRefundService) {
    super(paymentRefundService, 'PAYMENT_REFUND');
  }

  protected override getSearchFields(): (keyof PaymentRefund)[] {
    return ['id', 'transaction_code', 'amount'];
  }

  protected getFindOneOptions(id: number): FindOneOptions<PaymentRefund> {
    return {
      where: { id: id as any },
      relations: ['orderRefund', 'orderRefund.order', 'staff'],
    };
  }

  protected override getFindAllOptions(): FindManyOptions<PaymentRefund> {
    return {
      relations: {
        orderRefund: true,
        staff: true,
      },
    };
  }
}
