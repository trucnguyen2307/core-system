import { PartialType } from '@nestjs/swagger';
import { CreateOrderItemDto } from './create-order-items.dto';

export class UpdateOrderItemDto extends PartialType(CreateOrderItemDto) {}
