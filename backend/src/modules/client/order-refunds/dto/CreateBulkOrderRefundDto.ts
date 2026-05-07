import { IsUUID, IsString, IsOptional, MaxLength, IsArray, ArrayNotEmpty, IsInt } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { OrderRefundType } from 'src/common/enums/order-refund-type.enum';

export class CreateBulkOrderRefundDto {
  @ApiProperty({ example: 'a3f5c2e1-8b4d-4f2a-9c1e-123456789abc' })
  @IsUUID()
  order_id: string;

  @ApiProperty({ example: [1, 2, 3] })
  @IsArray()
  @ArrayNotEmpty()
  @Transform(({ value }) => (Array.isArray(value) ? value.map(Number) : [Number(value)]))
  @IsInt({ each: true })
  order_item_ids: number[];

  @ApiProperty({ example: 'Product is defective' })
  @IsString()
  @MaxLength(1000)
  reason: string;

  @ApiPropertyOptional({ example: 'uploads/refunds/image.png' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  evidence_image?: string;

  @ApiProperty({ example: OrderRefundType.REFUND })
  @IsString()
  type: OrderRefundType;
}