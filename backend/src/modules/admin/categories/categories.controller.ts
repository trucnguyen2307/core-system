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
import { FileInterceptor } from '@nestjs/platform-express';
import { CategoriesService } from './categories.service';
import { JwtAdminAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-admin.guard';
import { PermissionGuard } from 'src/common/guard/admin/permission.guard';
import { Permissions } from 'src/common/decorators/permission.decorator';

@ApiTags('Admin - Categories')
@UseGuards(JwtAdminAuthGuard, PermissionGuard)
@Controller('admin/categories')
@ApiBearerAuth()
@SetMetadata('entity', 'CATEGORY')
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

  @Permissions('CREATE')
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

  @Permissions('UPDATE')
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
