import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';

export class CreateOrderReufundDto {
  @ApiProperty({ example: '1', description: 'ID của đơn hàng (bigint)' })
  @IsNotEmpty()
  @IsString()
  order_id: string;

  @ApiProperty({ example: 9999999, description: 'ID của sản phẩm' })
  @IsNotEmpty()
  @IsNumber()
  product_id: number;

  @ApiProperty({ example: 2, description: 'Số lượng mua' })
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  quantity: number;

  @ApiProperty({ example: 275000.0, description: 'Đơn giá lúc mua' })
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  price: number;
}
