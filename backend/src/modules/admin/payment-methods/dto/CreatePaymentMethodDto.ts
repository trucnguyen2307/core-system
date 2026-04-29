import { IsNotEmpty, IsString, IsOptional, IsBoolean, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePaymentMethodDto {
  @ApiProperty({ example: 'CASH' })
  @IsNotEmpty({ message: 'Payment method code is required' })
  @IsString()
  @MaxLength(20, { message: 'Code must not exceed 20 characters' })
  code: string;

  @ApiProperty({ example: 'Thanh toán tiền mặt' })
  @IsNotEmpty({ message: 'Payment method name is required' })
  @IsString()
  @MaxLength(100, { message: 'Name must not exceed 100 characters' })
  name: string;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean({ message: 'Active status must be a boolean value' })
  is_active?: boolean;
}
