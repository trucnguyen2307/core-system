import {
  Body,
  Controller,
  Param,
  Post,
  Put,
  Get,
  Delete,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiExcludeEndpoint,
  ApiBody,
} from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { Category } from './entities/category.entity';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/CreateCategoryDto';
import { UpdateCategoryDto } from './dto/UpdateCategoryDto';
import { JwtAuthGuard } from 'src/common/guard/jwt-auth.guard';

@ApiTags('Admin - Categories')
@Controller('admin/categories')
@ApiBearerAuth()
@SetMetadata('entity', 'CATEGORY')
@UseGuards(JwtAuthGuard)
export class CategoriesController extends BaseController<
  Category,
  CreateCategoryDto,
  UpdateCategoryDto,
  number
> {
  constructor(private readonly categoriesService: CategoriesService) {
    super(categoriesService, 'Category');
  }

  protected override getSearchFields(): (keyof Category)[] {
    return ['name', 'category_code'];
  }

  @Post()
  @ApiBody({ type: CreateCategoryDto })
  async create(@Body() dto: CreateCategoryDto) {
    return await this.categoriesService.create(dto);
  }

  @Put(':id')
  @ApiBody({ type: UpdateCategoryDto })
  async update(@Param('id') id: number, @Body() dto: UpdateCategoryDto) {
    return await this.categoriesService.update(id, dto);
  }
}
