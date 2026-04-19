import { Controller, Get, Query, Param } from '@nestjs/common';
import { ProductsService } from '../../admin/products/products.service';
import { Public } from 'src/common/decorators/public.decorator';
import { BaseController } from 'src/common/base/base.controller';
import { Product } from 'src/modules/admin/products/entities/product.entity';
import { CreateProductDto } from 'src/modules/admin/products/dto/CreateProductDto';
import { UpdateProductDto } from 'src/modules/admin/products/dto/UpdateProductDto';

@Controller('client/products')
// 1. Phải truyền đầy đủ Generics cho BaseController giống Admin
export class ClientProductsController extends BaseController<
  Product,
  CreateProductDto,
  UpdateProductDto,
  number
> {
  constructor(private readonly productsService: ProductsService) {
    // 2. Gọi super để kế thừa toàn bộ logic từ base
    super(productsService, 'Product');
  }

  // 3. Ghi đè hàm findAll để mở Public
  @Public()
  @Get()
  async findAll(@Query() query: any) {
    // Gọi lại logic của BaseController thông qua super
    return super.findAll(query);
  }

  // 4. Nếu cần thêm hàm lấy chi tiết sản phẩm (nếu BaseController có findOne)
  @Public()
  @Get(':id')
  async findOne(@Param('id') id: number) {
    return super.findOne(id);
  }
}
