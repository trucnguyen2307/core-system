import { PartialType } from '@nestjs/swagger';
import { CreateDeliveryDto } from './CreateDeliveryDto';

export class UpdateDeliveryDto extends PartialType(CreateDeliveryDto) {}
