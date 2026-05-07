import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseService } from 'src/common/base/base.service';
import { Repository } from 'typeorm';
import { PaymentRefund } from './payment-refund.entity';
import { RefundStatus } from 'src/common/enums/refund-status.enum';
import { AccountType } from 'src/common/enums/account-type.enum';

@Injectable()
export class PaymentRefundService extends BaseService<PaymentRefund, number> {
  constructor(
    @InjectRepository(PaymentRefund)
    private readonly paymentRefundRepository: Repository<PaymentRefund>,
  ) {
    super(paymentRefundRepository);
  }

  async updateStatus(
    id: number,
    status: RefundStatus,
    staffInfo: { id: string; staffCode: string; type: string },
    payload?: { transaction_code?: string; failure_reason?: string },
  ) {
    const refund = await this.paymentRefundRepository.findOne({
      where: { id: id as any },
    });

    if (!refund)
      throw new NotFoundException(`Payment refund not found with ID: ${id}`);

    if (refund.staff_id && staffInfo.type !== AccountType.ADMIN) {
      throw new ForbiddenException(
        'This payment refund has already been processed by another staff',
      );
    }

    refund.status = status;
    refund.staff_id = staffInfo.id;
    refund.processed_at = new Date();
    if (payload?.transaction_code) refund.transaction_code = payload.transaction_code;
    if (payload?.failure_reason) refund.failure_reason = payload.failure_reason;

    await this.paymentRefundRepository.save(refund);

    return {
      message: 'Payment refund status updated successfully',
      data: {
        id: refund.id,
        status: refund.status,
        processedBy: staffInfo.staffCode,
        processedAt: refund.processed_at,
      },
    };
  }
}
