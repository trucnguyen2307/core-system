import { PartialType } from '@nestjs/swagger';
import { CreatePaymentMethodDto } from './CreatePaymentMethodDto';

export class UpdatePaymentMethodDto extends PartialType(CreatePaymentMethodDto) {}
