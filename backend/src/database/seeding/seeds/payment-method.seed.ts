import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PaymentMethod } from 'src/modules/admin/payment-methods/payment-methods.entity';

import { Repository } from 'typeorm';

@Injectable()
export class PaymentMethodsSeed {
  constructor(
    @InjectRepository(PaymentMethod)
    private readonly paymentMethodRepo: Repository<PaymentMethod>,
  ) {}

  async run(): Promise<void> {
    const count = await this.paymentMethodRepo.count();
    if (count > 0) return;

    const rawMethods: Array<Partial<PaymentMethod>> = [
      {
        code: 'CASH',
        name: 'Thanh toán tiền mặt (COD)',
        is_active: true,
      },
      {
        code: 'BANK',
        name: 'Chuyển khoản ngân hàng',
        is_active: true,
      },
      {
        code: 'MOMO',
        name: 'Ví MoMo',
        is_active: true,
      },
      {
        code: 'VNPAY',
        name: 'VNPay QR',
        is_active: true,
      },
    ];

    const data = rawMethods.map((m) => ({
      ...m,
    }));

    await this.paymentMethodRepo.save(this.paymentMethodRepo.create(data));

    console.log('✅ Seed Payment Methods thành công!');
  }
}
