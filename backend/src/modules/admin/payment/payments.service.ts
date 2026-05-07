import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Payment } from './payment.entity';
import { Repository } from 'typeorm';
import { UpdatePaymentDto } from './dto/update-payment.dto';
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
        ...(query.payment_method_id && {
          payment_method_id: Number(query.payment_method_id),
        }),
        ...(query.status && { status: query.status }),
      },
    );
  }

  async update(id: string, dto: any): Promise<Payment> {
    return super.update(id, dto as any);
  }

  async remove(id: string) {
    return super.delete(id);
  }
}
