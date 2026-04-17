import { PartialType } from '@nestjs/swagger';
import { CreateOrderReufundDto } from './create-order-items.dto';

export class UpdateOrderRefundDto extends PartialType(CreateOrderReufundDto) {}
