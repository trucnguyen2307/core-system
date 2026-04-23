import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNumber, IsOptional, Min } from 'class-validator';

export class UpdateCartItemDto {
  @ApiPropertyOptional({ example: 3, description: 'Số lượng mới' })
  @IsInt()
  @Min(1)
  @IsOptional()
  quantity?: number;

  @ApiPropertyOptional({ example: 150000, description: 'Giá mới' })
  @IsNumber()
  @Min(0)
  @IsOptional()
  price?: number;
}
