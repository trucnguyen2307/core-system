import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseService } from 'src/common/base/base.service';
import { Repository } from 'typeorm';
import { PaymentRefund } from './payment-refund.entity';
import { RefundStatus } from 'src/common/enums/refund-status.enum';
import { PaymentStatus } from 'src/common/enums/payment-status.enum';
import { AccountType } from 'src/common/enums/account-type.enum';

const TERMINAL_STATUSES: RefundStatus[] = [RefundStatus.COMPLETED, RefundStatus.FAILED];

@Injectable()
export class PaymentRefundService extends BaseService<PaymentRefund, number> {
  constructor(
    @InjectRepository(PaymentRefund)
    private readonly paymentRefundRepository: Repository<PaymentRefund>,
  ) {
    super(paymentRefundRepository);
  }

  /** Update the status of a payment refund with full production-grade validation */
  async updateStatus(
    id: number,
    status: RefundStatus,
    staffInfo: { id: string; staffCode: string; type: string },
    payload?: { transaction_code?: string; failure_reason?: string },
  ) {
    const refund = await this.paymentRefundRepository.findOne({
      where: { id: id as any },
      relations: ['payment'],
    });

    if (!refund)
      throw new NotFoundException(`Payment refund not found with ID: ${id}`);

    // Refund must be linked to a payment
    if (!refund.payment_id || !refund.payment)
      throw new BadRequestException('This refund is not linked to any payment.');

    // Can only refund a successfully completed payment
    if (refund.payment.status !== PaymentStatus.SUCCESS)
      throw new BadRequestException(
        'Cannot process refund: the linked payment has not been completed.',
      );

    // Refund amount must not exceed the original payment
    if (Number(refund.amount) > Number(refund.payment.amount))
      throw new BadRequestException(
        'Refund amount exceeds the original payment amount.',
      );

    // Terminal statuses can only be overridden by ADMIN
    if (
      TERMINAL_STATUSES.includes(refund.status) &&
      staffInfo.type !== AccountType.ADMIN
    )
      throw new ForbiddenException(
        'This refund has already been finalized and cannot be modified.',
      );

    // A refund already claimed by a different staff member cannot be touched by non-admin
    if (
      refund.staff_id &&
      refund.staff_id !== staffInfo.id &&
      staffInfo.type !== AccountType.ADMIN
    )
      throw new ForbiddenException(
        'This refund is already being processed by another staff member.',
      );

    // Transaction code is mandatory when marking a refund as completed
    if (status === RefundStatus.COMPLETED && !payload?.transaction_code)
      throw new BadRequestException(
        'A transaction code is required when completing a refund.',
      );

    // Failure reason is mandatory when marking a refund as failed
    if (status === RefundStatus.FAILED && !payload?.failure_reason)
      throw new BadRequestException(
        'A failure reason is required when marking a refund as failed.',
      );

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
