import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';
import { ArticleType } from 'src/common/enums/article-type.enum';

export class CreateArticleDto {
  @ApiProperty({
    description: 'Tên bài viết / Tiêu đề',
    example: 'Lịch sử hình thành',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    enum: ArticleType,
    description: 'Loại nội dung: blog, article hoặc timeline',
    example: ArticleType.ARTICLE,
  })
  @IsEnum(ArticleType)
  @IsNotEmpty()
  type: ArticleType;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'File ảnh bìa bài viết',
  })
  @IsOptional()
  image?: any;

  @ApiPropertyOptional({
    description: 'Mô tả bài viết (nếu để trống hệ thống sẽ tự sinh ra)',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({
    description: 'Siêu dữ liệu dạng JSON',
    example: { author: 'Neo', year: 2026 },
  })
  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;
}
