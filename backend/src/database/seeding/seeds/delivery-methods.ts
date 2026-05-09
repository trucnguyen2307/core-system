import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeliveryMethod } from 'src/modules/admin/delivery-methods/delivery-method.entity';
import { Repository } from 'typeorm';

@Injectable()
export class DeliveryMethodsSeed {
  constructor(
    @InjectRepository(DeliveryMethod)
    private readonly deliveryMethodRepo: Repository<DeliveryMethod>,
  ) {}

  async run(): Promise<void> {
    const count = await this.deliveryMethodRepo.count();
    if (count > 0) return;

    const rawMethods: Array<Partial<DeliveryMethod>> = [
      {
        code: 'FAST',
        name: 'Express',
        price: 30000,
        estimated_time: '2-4 hours',
        is_active: true,
      },
      {
        code: 'NORMAL',
        name: 'Standard',
        price: 15000,
        estimated_time: '1-2 days',
        is_active: true,
      },
      {
        code: 'SAVE',
        name: 'Economy',
        price: 10000,
        estimated_time: '3-5 days',
        is_active: true,
      },
    ];

    const data = rawMethods.map((m) => ({
      ...m,
    }));

    await this.deliveryMethodRepo.save(this.deliveryMethodRepo.create(data));

    console.log('Seed Delivery Methods successfully!');
  }
}
