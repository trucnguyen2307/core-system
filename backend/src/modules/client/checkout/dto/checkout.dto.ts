import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
} from 'class-validator';

export class CheckoutDto {
  @ApiProperty({ example: '123 Nguyen Hue, Q1, TP.HCM' })
  @IsString()
  @IsNotEmpty()
  shipping_address: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @IsPositive()
  payment_method_id: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  @IsPositive()
  delivery_method_id: number;

  @ApiProperty({ example: 'Nguyen Van A' })
  @IsString()
  @IsNotEmpty()
  receiver_name: string;

  @ApiProperty({ example: '0901234567' })
  @IsString()
  @IsNotEmpty()
  receiver_phone: string;

  @ApiPropertyOptional({ example: ['uuid-1', 'uuid-2'] })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  selected_item_ids?: string[];
}
