// src/modules/admin/orders/dto/create-order.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Min,
  ValidateNested,
} from 'class-validator';
import { DeliveryType } from 'src/common/enums/delivery-type.enum';

export class OrderItemDto {
  @ApiProperty({ example: 'GA00001', description: 'Mã SP 7 ký tự' })
  @IsString()
  @Length(7, 7)
  product_id: string;

  @ApiProperty({ example: 2, description: 'Số lượng mua' })
  @IsInt()
  @Min(1)
  quantity: number;
}

export class CreateOrderDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID người dùng (UUID)',
  })
  @IsString()
  @IsNotEmpty()
  user_id: string;

  // Chờ người dùng gửi lên mã SP (7 chữ số) để làm dữ liệu sinh order_code
  @ApiProperty({
    example: 'GA00001', // 👈 Ví dụ mã SP 7 ký tự chuẩn Arts Shop
    description: 'Mã sản phẩm 7 chữ số (Dùng để sinh order_code)',
  })
  @IsString()
  @Length(7, 7, { message: 'Product ID phải có đúng 7 chữ số' })
  product_id: string;

  @ApiPropertyOptional({
    example: 'LINESTRING(106.7009 10.7769, 106.7015 10.7775)',
    description: 'Địa chỉ giao hàng (Tọa độ WKT)',
  })
  @IsString()
  @IsOptional()
  shipping_address?: string;

  @ApiProperty({
    enum: DeliveryType,
    example: DeliveryType.STANDARD,
    description: 'Hình thức giao hàng (STANDARD hoặc EXPRESS)',
  })
  @IsEnum(DeliveryType)
  delivery_type: DeliveryType;

  @ApiProperty({ type: [OrderItemDto], description: 'Danh sách sản phẩm' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];
}
