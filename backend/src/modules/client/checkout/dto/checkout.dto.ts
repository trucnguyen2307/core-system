import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsInt, IsNotEmpty, IsOptional, IsPositive, IsString, IsUUID } from 'class-validator';

export class CheckoutDto {
  @ApiProperty({ example: '123 Nguyen Hue, Q1, TP.HCM', description: 'Địa chỉ giao hàng' })
  @IsString()
  @IsNotEmpty()
  shipping_address: string;

  @ApiProperty({ example: 1, description: 'ID phương thức thanh toán' })
  @IsInt()
  @IsPositive()
  payment_method_id: number;

  @ApiProperty({ example: 1, description: 'ID phương thức vận chuyển' })
  @IsInt()
  @IsPositive()
  delivery_method_id: number;

  @ApiPropertyOptional({ example: 'Nguyen Van A' })
  @IsOptional()
  @IsString()
  receiver_name?: string;

  @ApiPropertyOptional({ example: '0901234567' })
  @IsOptional()
  @IsString()
  receiver_phone?: string;

  @ApiPropertyOptional({ example: ['uuid-1', 'uuid-2'], description: 'ID cart_item được chọn. Nếu không truyền thì checkout tất cả.' })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  selected_item_ids?: string[];
}
