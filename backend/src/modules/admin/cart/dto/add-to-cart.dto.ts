import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class AddToCartDto {
  @ApiProperty({ example: 1, description: 'ID sản phẩm' })
  @IsInt()
  product_id: number;

  @ApiProperty({ example: 1, description: 'Số lượng muốn thêm vào giỏ' })
  @IsInt()
  @Min(1)
  quantity: number;
}
