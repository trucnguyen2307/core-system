import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from 'src/common/base/base.service';
import { PaymentMethod } from './payment-methods.entity';

@Injectable()
export class PaymentMethodService extends BaseService<PaymentMethod> {
  constructor(
    @InjectRepository(PaymentMethod)
    protected readonly repository: Repository<PaymentMethod>,
  ) {
    super(repository);
  }
}
