import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateProductImageDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  product_id: number;

  @ApiProperty({ example: 'uploads/products/product-gallery-1.jpg' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  image_url: string | Express.Multer.File;
}
