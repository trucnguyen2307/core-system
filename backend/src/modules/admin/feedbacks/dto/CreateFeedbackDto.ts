import {
  IsInt,
  IsString,
  IsOptional,
  IsArray,
  Min,
  Max,
  IsNotEmpty,
  IsNumber,
  IsUUID,
  IsBoolean,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateFeedbackDto {
  @ApiProperty({
    example: 5,
    description: 'Số sao đánh giá từ 1 đến 5',
    minimum: 1,
    maximum: 5,
  })
  @IsInt()
  @Min(1)
  @Max(5)
  @IsNotEmpty()
  rating: number;

  @ApiPropertyOptional({
    example: 'Sản phẩm rất tốt, đóng gói kỹ!',
    description: 'Nội dung phản hồi từ khách hàng',
  })
  @IsString()
  @IsOptional()
  comment?: string;

  @ApiPropertyOptional({
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  images?: string[];

  @ApiProperty({
    example: 101,
    description: 'ID của dòng hàng trong đơn hàng (liên kết 1-1)',
  })
  @IsNumber()
  @IsNotEmpty()
  order_item_id: number;

  @ApiProperty({
    example: 50,
    description: 'ID của sản phẩm (dùng để truy vấn nhanh)',
  })
  @IsNumber()
  @IsNotEmpty()
  product_id: number;

  @ApiProperty({
    example: '7e7d0b47-a22d-4ae2-9ed8-1f9b8e14e2f1',
    description: 'ID user owner of this feedback',
  })
  @IsUUID()
  @IsNotEmpty()
  user_id: string;

  @ApiPropertyOptional({
    example: 'fd86f9ff-12bb-4c28-84df-83161f10f97f',
    nullable: true,
    description: 'ID staff response owner. Null when feedback is created by user.',
  })
  @IsUUID()
  @IsOptional()
  staff_id?: string | null;

  @ApiPropertyOptional({
    example: false,
    description: 'Approval status. Customer feedback is pending by default.',
  })
  @IsBoolean()
  @IsOptional()
  status?: boolean;
}
