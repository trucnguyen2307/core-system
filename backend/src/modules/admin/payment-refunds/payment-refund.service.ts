import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseService } from 'src/common/base/base.service';
import { Repository } from 'typeorm';
import { PaymentRefund } from './payment-refund.entity';

@Injectable()
export class PaymentRefundService extends BaseService<PaymentRefund, number> {
  constructor(
    @InjectRepository(PaymentRefund)
    private readonly paymentRefundRepository: Repository<PaymentRefund>,
  ) {
    super(paymentRefundRepository);
  }
}
