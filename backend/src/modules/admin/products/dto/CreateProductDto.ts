import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ example: 'Handmade Greeting Card - Birthday Theme' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'Thiệp làm bằng tay cao cấp với họa tiết hoa nổi.' })
  @IsString()
  description: string;

  @ApiProperty({ example: 45000 }) // Giá tiền VNĐ cho thiệp
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ example: 100 })
  @IsNumber()
  @Min(0)
  stock: number;

  @ApiProperty({ example: 1 }) // ID của Category (ví dụ ID của Greeting Cards)
  @IsNumber()
  @IsNotEmpty()
  categoryId: number;
}