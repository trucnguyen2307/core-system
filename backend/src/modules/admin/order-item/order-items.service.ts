import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderItem } from './order-items.entity';
import { BaseService } from 'src/common/base/base.service';
@Injectable()
export class OrderItemsService extends BaseService<OrderItem> {
  constructor(
    @InjectRepository(OrderItem)
    protected readonly repository: Repository<OrderItem>,
  ) {
    super(repository);
  }
}
