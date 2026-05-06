import { PartialType } from '@nestjs/swagger';
import { CreateBlogDto } from './CreateBlogDto';

export class UpdateBlogDto extends PartialType(CreateBlogDto) {}
