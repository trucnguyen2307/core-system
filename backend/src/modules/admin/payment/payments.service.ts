import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Payment } from './payment.entity';
import { Repository } from 'typeorm';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import axios from 'axios';
import * as crypto from 'crypto';
import { PaymentStatus } from 'src/common/enums/payment-status.enum';
import { PaymentMethod } from 'src/common/enums/payment-method.enum';
import { BaseService } from 'src/common/base/base.service';

@Injectable()
export class PaymentsService extends BaseService<Payment, string> {
  constructor(
    @InjectRepository(Payment)
    protected readonly repo: Repository<Payment>,
  ) {
    super(repo);
  }

  async findAll(query: any) {
    return this.paginate(
      {},
      Number(query.page) || 1,
      Number(query.limit) || 10,
      query.search,
      ['order_id', 'transaction_code'],
      {
        ...(query.payment_method && { payment_method: query.payment_method }),
        ...(query.status && { status: query.status }),
      },
    );
  }

  async update(id: string, dto: UpdatePaymentDto): Promise<Payment> {
    return super.update(id, dto as any);
  }

  async remove(id: string) {
    return super.delete(id);
  }
}
