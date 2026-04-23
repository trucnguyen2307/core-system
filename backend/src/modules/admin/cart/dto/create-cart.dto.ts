import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsUUID } from 'class-validator';

export class CreateCartDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID người dùng (UUID)',
  })
  @IsUUID()
  @IsNotEmpty()
  user_id: string;
}
