import { PartialType } from '@nestjs/swagger';
import { CreateProductImageDto } from './CreateProductImageDto';

export class UpdateProductImageDto extends PartialType(CreateProductImageDto) {}
