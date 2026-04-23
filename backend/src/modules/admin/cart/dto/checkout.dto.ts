import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsOptional, IsPositive, IsString } from 'class-validator';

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

  @ApiPropertyOptional({ example: 'Nguyen Van A', description: 'Tên người nhận' })
  @IsOptional()
  @IsString()
  receiver_name?: string;

  @ApiPropertyOptional({ example: '0901234567', description: 'Số điện thoại người nhận' })
  @IsOptional()
  @IsString()
  receiver_phone?: string;
}
