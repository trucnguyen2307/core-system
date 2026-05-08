import {
  Body,
  Controller,
  Param,
  Patch,
  Req,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiParam, ApiTags } from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import type { FindManyOptions, FindOneOptions } from 'typeorm';
import { JwtAdminAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-admin.guard';
import { PermissionGuard } from 'src/common/guard/admin/permission.guard';
import { PaymentRefund } from './payment-refund.entity';
import { PaymentRefundService } from './payment-refund.service';
import { RefundStatus } from 'src/common/enums/refund-status.enum';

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
      relations: [
        'orderRefund',
        'orderRefund.order',
        'orderRefund.order.user',
        'orderRefund.orderItem',
        'orderRefund.orderItem.product',
        'staff',
        'payment',
        'payment.payment_method',
      ],
    };
  }

  protected override getFindAllOptions(): FindManyOptions<PaymentRefund> {
    return {
      relations: {
        orderRefund: {
          order: {
            user: true,
          },
          orderItem: {
            product: true,
          },
        },
        staff: true,
        payment: {
          payment_method: true,
        },
      },
    };
  }

  @Patch('update-status/:id')
  @ApiBearerAuth()
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: Object.values(RefundStatus) },
        transaction_code: { type: 'string' },
        failure_reason: { type: 'string' },
      },
    },
  })
  async updateStatus(
    @Param('id') id: number,
    @Body()
    body: {
      status: RefundStatus;
      transaction_code?: string;
      failure_reason?: string;
    },
    @Req() req: any,
  ) {
    return await this.paymentRefundService.updateStatus(
      id,
      body.status,
      {
        id: req.user?.id || '',
        staffCode: req.user?.staff_code || '',
        type: req.user?.type || '',
      },
      {
        transaction_code: body.transaction_code,
        failure_reason: body.failure_reason,
      },
    );
  }
}
