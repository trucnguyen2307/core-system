import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
  SetMetadata,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiExcludeEndpoint,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guard/jwt-auth.guard';
import { BaseController } from 'src/common/base/base.controller';
import { CreateProductDto } from './dto/CreateProductDto';
import { UpdateProductDto } from './dto/UpdateProductDto';
import { Product } from './entities/product.entity';
import { ProductsService } from './products.service';
@ApiTags('Admin - Products')
@SetMetadata('entity', 'PRODUCT')
@Controller('admin/products')
export class ProductsController extends BaseController<
  Product,
  CreateProductDto,
  UpdateProductDto,
  number
> {
  constructor(private readonly productsService: ProductsService) {
    super(productsService, 'Product');
  }

  protected override getSearchFields(): (keyof Product)[] {
    return ['name', 'product_code'];
  }

  @Post()
  @ApiBody({ type: CreateProductDto })
  async create(@Body() dto: CreateProductDto) {
    return await this.productsService.create(dto);
  }

  @Put(':id')
  @ApiBody({ type: UpdateProductDto })
  async update(@Param('id') id: number, @Body() dto: UpdateProductDto) {
    return await this.productsService.update(id, dto);
  }
}
