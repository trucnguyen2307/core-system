import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from 'src/common/base/base.service';
import { DeliveryMethod } from './delivery-method.entity';

@Injectable()
export class DeliveryMethodService extends BaseService<DeliveryMethod> {
  constructor(
    @InjectRepository(DeliveryMethod)
    protected readonly repository: Repository<DeliveryMethod>,
  ) {
    super(repository);
  }
}
