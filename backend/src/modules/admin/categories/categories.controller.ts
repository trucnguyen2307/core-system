import {
  Body,
  Controller,
  Param,
  Post,
  Put,
  Delete,
  SetMetadata,
  UseGuards,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiBody, ApiParam } from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { Category } from './entities/category.entity';

import { CreateCategoryDto } from './dto/CreateCategoryDto';
import { UpdateCategoryDto } from './dto/UpdateCategoryDto';
import { JwtAuthGuard } from 'src/common/guard/jwt-auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { CategoriesService } from './categories.service';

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
  constructor(private readonly categoryService: CategoriesService) {
    super(categoryService, 'CATEGORY');
  }

  protected override getSearchFields(): (keyof Category)[] {
    return ['name', 'category_code'];
  }

  @Post()
  @UseInterceptors(FileInterceptor('image_url'))
  @ApiBody({ type: CreateCategoryDto })
  async create(
    @Body() dto: CreateCategoryDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (file) {
      dto.image_url = file;
    }
    console.log(dto);
    return await this.categoryService.createCategory(dto, 'categories');
  }

  @Put(':id')
  @UseInterceptors(FileInterceptor('image_url'))
  @ApiBody({ type: UpdateCategoryDto })
  async update(
    @Param('id') id: number,
    @Body() dto: UpdateCategoryDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (file) {
      dto.image_url = file;
    }

    return await this.categoryService.updateCategory(id, dto, 'categories');
  }

  @Delete(':id')
  @ApiParam({ name: 'id' })
  async delete(@Param('id') id: number) {
    return await this.categoryService.delete(id);
  }
}
