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
import { ApiTags, ApiBearerAuth, ApiOperation, ApiExcludeEndpoint } from '@nestjs/swagger';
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
export class CategoriesController extends BaseController<Category, CreateCategoryDto, UpdateCategoryDto, number> {
  constructor(private readonly categoriesService: CategoriesService) {
    super(categoriesService, 'Category');
  }

  @ApiExcludeEndpoint()
  override async findOne(@Param('id') id: number) { return super.findOne(id); }

  @ApiExcludeEndpoint()
  override async update(@Param('id') id: number, @Body() dto: UpdateCategoryDto) { return super.update(id, dto); }

  @ApiExcludeEndpoint()
  override async remove(@Param('id') id: number) { return super.delete(id); }

  @Get('code/:code')
  @ApiOperation({ summary: 'Lấy danh mục theo MÃ' })
  async findOneByCode(@Param('code') code: string) {
    return await this.categoriesService.findByCode(code);
  }

  @Post()
  @ApiOperation({ summary: 'Tạo danh mục mới' })
  async createCategory(@Body() dto: CreateCategoryDto) {
    return await this.categoriesService.createCategory(dto);
  }

  @Put('code/:code')
  @ApiOperation({ summary: 'Cập nhật danh mục theo mã' })
  async updateByCode(@Param('code') code: string, @Body() dto: UpdateCategoryDto) {
    return await this.categoriesService.updateByCode(code, dto);
  }

  @Delete('code/:code')
  @ApiOperation({ summary: 'Xóa danh mục theo mã' })
  async deleteByCode(@Param('code') code: string) {
    return await this.categoriesService.removeByCode(code);
  }
}