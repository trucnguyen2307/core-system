import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCategoryDto {
  @ApiProperty({ example: 'GA' })
  @IsString()
  @IsNotEmpty({ message: 'Mã danh mục không được để trống' })
  @MaxLength(2)
  category_code: string;

  @ApiProperty({ example: 'Gifts' })
  @IsString()
  @IsNotEmpty({ message: 'Tên danh mục không được để trống' })
  @MaxLength(255)
  name: string;

  @ApiProperty({ required: false, example: 'https://link-anh.com/cate.jpg' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  image_url?: Express.Multer.File;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ required: false, default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
