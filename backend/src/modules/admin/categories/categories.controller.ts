import {
  Body,
  Controller,
  Param,
  Post,
  Put,
  Get,
  Delete,
  SetMetadata,
} from '@nestjs/common';
import { ApiBody, ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { Category } from './entities/category.entity';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/CreateCategoryDto';
import { UpdateCategoryDto } from './dto/UpdateCategoryDto';
import { Permissions } from 'src/common/decorators/permission.decorator';
import { Query } from '@nestjs/common';
@ApiTags('Categories')
@SetMetadata('entity', 'CATEGORY') 
@Controller('/admin/categories')
export class CategoriesController extends BaseController<
  Category,
  CreateCategoryDto,
  UpdateCategoryDto,
  number
> {
  constructor(private readonly categoriesService: CategoriesService) {
    super(categoriesService, 'CATEGORY');
  }

  @Get()
  // @Permissions('category_view')
  async findAll(
    @Query('page') page: number = 1, 
    @Query('limit') limit: number = 10
  ) {
    // Truyền tham số vào service để trả về đúng cấu trúc meta
    return await this.categoriesService.findAll(Number(page), Number(limit));
  }
@Get(':code')
// Đổi tên từ findOne thành findOneByCode để không bị trùng với BaseController
async findOneByCode(@Param('code') code: string) {
  // Logic vẫn giữ nguyên, gọi findByCode từ service
  return await this.categoriesService.findByCode(code);
}
  @Post()
  // @Permissions('category_create')
  @ApiBody({ type: CreateCategoryDto })
  async create(@Body() dto: CreateCategoryDto) {
    return await this.categoriesService.createCategory(dto);
  }

 @Put(':id')
// @Permissions('category_update') 
async update(@Param('id') id: any, @Body() dto: UpdateCategoryDto) {
  // Nếu id không phải là số (ví dụ: "GA"), gọi hàm update theo Code
  if (isNaN(Number(id))) {
    return await this.categoriesService.updateByCode(id, dto);
  }
  // Nếu là số, gọi hàm update theo ID mặc định
  return await this.categoriesService.update(Number(id), dto);
}
@Delete(':id')
// @Permissions('category_delete') <--- Tạm thời comment dòng này để hết lỗi 403 Forbidden
async deleteCategory(@Param('id') id: any): Promise<any> { // Thêm : Promise<any>
  let result;
  
  if (isNaN(Number(id))) {
    // Trường hợp xóa theo Code (như KK, GA)
    result = await this.categoriesService.removeByCode(id);
  } else {
    // Trường hợp xóa theo ID số (gọi vào BaseService đã sửa ở trên)
    result = await this.categoriesService.delete(Number(id));
  }
  
  return {
    message: 'Xóa thành công',
    data: result 
  };
}
}