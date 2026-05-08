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
    description: 'Article title / Name',
    example: 'Formation History',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    enum: ArticleType,
    description: 'Content type: blog, article or timeline',
    example: ArticleType.ARTICLE,
  })
  @IsEnum(ArticleType)
  @IsNotEmpty()
  type: ArticleType;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Article cover image file',
  })
  @IsOptional()
  image?: any;

  @ApiPropertyOptional({
    description:
      'Article description (if empty, the system will auto-generate)',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({
    description: 'Metadata in JSON format',
    example: { author: 'Neo', year: 2026 },
  })
  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;
}
