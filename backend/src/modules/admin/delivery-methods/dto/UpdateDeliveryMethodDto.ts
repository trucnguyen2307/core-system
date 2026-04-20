import { PartialType } from '@nestjs/swagger';
import { CreateDeliveryMethodDto } from './CreateDeliveryMethodDto';

export class UpdateDeliveryMethodDto extends PartialType(
  CreateDeliveryMethodDto,
) {}
