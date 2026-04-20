import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsOptional,
  IsBoolean,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateDeliveryMethodDto {
  @ApiProperty({ example: 'EXPRESS_DELIVERY' })
  @IsNotEmpty({ message: 'Delivery method code is required' })
  @IsString()
  @MaxLength(20, { message: 'Code must not exceed 20 characters' })
  code: string;

  @ApiProperty({ example: 'Express Shipping' })
  @IsNotEmpty({ message: 'Delivery method name is required' })
  @IsString()
  @MaxLength(100, { message: 'Name must not exceed 100 characters' })
  name: string;

  @ApiProperty({ example: 15.0 })
  @IsNotEmpty({ message: 'Price is required' })
  @IsNumber({}, { message: 'Price must be a number' })
  @Min(0, { message: 'Price cannot be less than 0' })
  price: number;

  @ApiProperty({ example: '2-3 business days' })
  @IsNotEmpty({ message: 'Estimated time is required' })
  @IsString()
  @MaxLength(100, { message: 'Estimated time must not exceed 100 characters' })
  estimated_time: string;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean({ message: 'Active status must be a boolean value' })
  is_active?: boolean;
}
