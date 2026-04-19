import { Controller, Get, Query, Param } from '@nestjs/common';
import { Public } from 'src/common/decorators/public.decorator';
import { BaseController } from 'src/common/base/base.controller';
import { CategoriesService } from 'src/modules/admin/categories/categories.service';
import { Category } from 'src/modules/admin/categories/entities/category.entity';
import { CreateCategoryDto } from 'src/modules/admin/categories/dto/CreateCategoryDto';
import { UpdateCategoryDto } from 'src/modules/admin/categories/dto/UpdateCategoryDto';

@Controller('client/categories')
export class ClientCategoriesController extends BaseController<
  Category,
  CreateCategoryDto,
  UpdateCategoryDto,
  number
> {
  constructor(private readonly categoriesService: CategoriesService) {
    super(categoriesService, 'Category');
  }

  @Public()
  @Get()
  async findAll(@Query() query: any): Promise<any> {
    return this.categoriesService.getCategoriesWithProductCount();
  }

  // @Public()
  // @Get()
  // async findAll(@Query() query: any) {
  //   return super.findAll(query);
  // }

  @Public()
  @Get(':id')
  async findOne(@Param('id') id: number) {
    return super.findOne(id);
  }
}
