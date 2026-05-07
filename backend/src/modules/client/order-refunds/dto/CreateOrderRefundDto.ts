import {
  IsUUID,
  IsInt,
  Min,
  IsString,
  IsOptional,
  MaxLength,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { OrderRefundType } from 'src/common/enums/order-refund-type.enum';

export class CreateOrderRefundDto {
  @ApiProperty({
    example: 'a3f5c2e1-8b4d-4f2a-9c1e-123456789abc',
    description: 'ID of the order',
  })
  @IsUUID()
  order_id: string;

  @ApiProperty({
    example: 1,
    description: 'ID of the order item to refund',
  })
  @Transform(({ value }) => parseInt(value, 10))
  @IsInt()
  @Min(1)
  order_item_id: number;

  @ApiProperty({
    example: 2,
    description: 'Quantity of items to refund',
  })
  @Transform(({ value }) => parseInt(value, 10))
  @IsInt()
  @Min(1)
  quantity: number;

  @ApiProperty({
    example: 'Product is defective',
    description: 'Reason for refund request',
  })
  @IsString()
  @MaxLength(1000)
  reason: string;

  @ApiPropertyOptional({
    example: 'uploads/refunds/image-123.png',
    description: 'Evidence image URL (optional)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  evidence_image?: string;

  @ApiProperty({
    example: OrderRefundType.REFUND,
    description: 'Type of refund request',
  })
  @IsString()
  type: OrderRefundType;
}
