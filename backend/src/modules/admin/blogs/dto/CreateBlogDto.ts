import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateBlogDto {
  @ApiProperty({ example: 'Donec commo is vulputate' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @ApiPropertyOptional({
    example: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Blog cover image file or image path',
  })
  @IsOptional()
  image_url?: any;

  @ApiPropertyOptional({ example: 'b7c72bd2-9f79-4f10-9d67-2d6302d4b9d9' })
  @IsString()
  @IsOptional()
  @MaxLength(36)
  staff_id?: string;
}
