import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNumber, IsUUID, Min } from 'class-validator';

export class CreateCartItemDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID giỏ hàng (UUID)',
  })
  @IsUUID()
  cart_id: string;

  @ApiProperty({ example: 1, description: 'ID sản phẩm' })
  @IsInt()
  product_id: number;

  @ApiProperty({ example: 2, description: 'Số lượng' })
  @IsInt()
  @Min(1)
  quantity: number;

  @ApiProperty({
    example: 150000,
    description: 'Giá tại thời điểm thêm vào giỏ',
  })
  @IsNumber()
  @Min(0)
  price: number;
}
