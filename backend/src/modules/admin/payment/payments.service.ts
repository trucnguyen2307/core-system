import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Payment } from './payment.entity';
import { Repository } from 'typeorm';
import { BaseService } from 'src/common/base/base.service';

@Injectable()
export class PaymentsService extends BaseService<Payment, string> {
  constructor(
    @InjectRepository(Payment)
    protected readonly repo: Repository<Payment>,
  ) {
    super(repo);
  }
}
