import { ApiProperty } from '@nestjs/swagger';

export class CreateCategoryDto {
  @ApiProperty()
  category_code: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  description: string;
}