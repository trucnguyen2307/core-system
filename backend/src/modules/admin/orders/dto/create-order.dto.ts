// src/modules/admin/orders/dto/create-order.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Length,
} from 'class-validator';
import { DeliveryType } from 'src/common/enums/delivery-type.enum';

export class CreateOrderDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  user_id: string;

  // Chờ người dùng gửi lên mã SP (7 chữ số) để làm dữ liệu sinh order_code
  @ApiProperty({ description: 'Mã sản phẩm 7 chữ số' })
  @IsString()
  @Length(7, 7, { message: 'Product ID phải có đúng 7 chữ số' })
  product_id: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  shipping_address?: string;

  @ApiProperty({ enum: DeliveryType })
  @IsEnum(DeliveryType)
  delivery_type: DeliveryType;

  @ApiProperty()
  @IsNumber()
  total_amount: number;
}
