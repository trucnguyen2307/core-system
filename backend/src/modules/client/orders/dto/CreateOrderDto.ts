import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

class CreateOrderItemDto {
  @ApiProperty({
    example: 101,
  })
  @IsInt()
  product_id: number;

  @ApiProperty({
    example: 2,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  quantity: number;
}

export class CreateOrderDto {
  @ApiProperty({
    example: 1,
  })
  @IsInt()
  delivery_method_id: number;

  @ApiProperty({
    example: 2,
  })
  @IsInt()
  payment_method_id: number;

  @ApiProperty({
    example: '123 Nguyen Trai, District 1, Ho Chi Minh City',
  })
  @IsString()
  @IsNotEmpty()
  shipping_address: string;

  @ApiPropertyOptional({
    example: 'John Doe',
  })
  @IsOptional()
  @IsString()
  receiver_name?: string;

  @ApiPropertyOptional({
    example: '0901234567',
  })
  @IsOptional()
  @IsString()
  receiver_phone?: string;

  @ApiProperty({
    type: [CreateOrderItemDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];

  /** Internal use only — PayPal order ID or omit for cash (falls back to order_code) */
  transaction_code?: string;
}
