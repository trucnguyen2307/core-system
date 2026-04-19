import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  IsDateString,
} from 'class-validator';
import { DeliveryStatus } from 'src/common/enums/delivery-status';

import { DeliveryType } from 'src/common/enums/delivery-type.enum';

export class CreateDeliveryDto {
  @IsUUID()
  order_id: string;

  @IsOptional()
  @IsUUID()
  staff_id?: string;

  @IsOptional()
  @IsString()
  staff_code?: string;

  @IsOptional()
  @IsString()
  shipping_address?: string;

  @IsEnum(DeliveryType)
  type: DeliveryType;

  @IsOptional()
  @IsEnum(DeliveryStatus)
  status?: DeliveryStatus;

  @IsOptional()
  @IsDateString()
  assigned_at?: Date;

  @IsOptional()
  @IsDateString()
  shipped_at?: Date;

  @IsOptional()
  @IsDateString()
  delivered_at?: Date;
}
