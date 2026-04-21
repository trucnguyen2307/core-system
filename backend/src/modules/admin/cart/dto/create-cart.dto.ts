// src/modules/admin/carts/dto/create-cart.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsInt, IsString, IsUUID, Min } from 'class-validator';

export class CreateCartDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID người dùng (UUID)',
  })
  @IsUUID()
  @IsNotEmpty()
  user_id: string;

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174001',
    description: 'ID thanh toán (UUID)',
  })
  @IsUUID()
  @IsNotEmpty()
  payment_id: string;

  @ApiProperty({
    example: 1,
    description: 'Số lượng sản phẩm trong giỏ hàng',
    default: 1,
  })
  @IsInt()
  @Min(1)
  quantity: number;
}
