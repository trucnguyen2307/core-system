import { Controller, Get, Query, Param, ParseIntPipe } from '@nestjs/common';
import { Public } from 'src/common/decorators/public.decorator';
import { ClientProductsService } from './product.service';
import { Product } from 'src/modules/admin/products/entities/product.entity';

export class ClientProductQueryDto {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: number;
  sortBy?: string;
  order?: 'ASC' | 'DESC' | 'asc' | 'desc';
  minPrice?: number;
  maxPrice?: number;
}

@Controller('client/products')
export class ClientProductsController {
  constructor(private readonly clientProductsService: ClientProductsService) {}

  @Public()
  @Get()
  async findAll(@Query() query: ClientProductQueryDto) {
    const filters = query.categoryId ? { category_id: query.categoryId } : {};
    const orderBy = query.sortBy
      ? ([{ [query.sortBy]: query.order || 'DESC' }] as Partial<
          Record<keyof Product, 'ASC' | 'DESC'>
        >[])
      : undefined;
    return this.clientProductsService.paginate({
      page: query.page,
      limit: query.limit,
      search: query.search,
      searchFields: ['name'],
      filters: filters,
      orderBy: orderBy,
      minPrice: query.minPrice ? Number(query.minPrice) : undefined,
      maxPrice: query.maxPrice ? Number(query.maxPrice) : undefined,
      options: {
        relations: ['category'],
      },
    });
  }

  @Public()
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.clientProductsService.findOne({
      where: { id: id },
      relations: ['category', 'product_images'],
    });
  }
}
