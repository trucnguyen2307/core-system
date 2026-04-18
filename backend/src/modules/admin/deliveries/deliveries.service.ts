import { Injectable, BadRequestException, Query } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { BaseService } from 'src/common/base/base.service';
import { Delivery } from './deliveries.entity';
import { Order } from '../orders/orders.entity';
import { OrderStatus } from 'src/common/enums/order-status.enum';
import { Staff } from '../staffs/staffs.entity';

@Injectable()
export class DeliveryService extends BaseService<Delivery, number> {
  constructor(
    @InjectRepository(Delivery)
    protected readonly repository: Repository<Delivery>,

    @InjectRepository(Staff)
    protected readonly staffRepository: Repository<Staff>,
  ) {
    super(repository);
  }

}
