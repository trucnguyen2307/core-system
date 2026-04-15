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
import { ApiBearerAuth, ApiExcludeEndpoint, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guard/jwt-auth.guard';
import { BaseController } from 'src/common/base/base.controller';
import { CreateProductDto } from './dto/CreateProductDto';
import { UpdateProductDto } from './dto/update-product.dto';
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
@Get()
  @ApiOperation({ summary: 'Lấy danh sách sản phẩm có phân trang và danh mục' })
  async findAll(@Query() query: any) {
    return await this.productsService.findAllWithRelation(query);
  }
  @Get('code/:code')
  @ApiOperation({ summary: 'Lấy sản phẩm theo MÃ' })
  async findByCode(@Param('code') code: string) {
    return await this.productsService.findByCode(code);
  }

  @Post()
  @ApiOperation({ summary: 'Tạo sản phẩm mới' })
  override async create(@Body() createProductDto: CreateProductDto) {
    return await this.productsService.createProduct(createProductDto);
  }

  @Put('code/:code')
  @ApiOperation({ summary: 'Cập nhật sản phẩm theo mã' })
  async updateByCode(
    @Param('code') code: string,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    return await this.productsService.updateByCode(code, updateProductDto);

  }

  @Delete('code/:code')
  @ApiOperation({ summary: 'Xóa sản phẩm theo mã' })
  async removeByCode(@Param('code') code: string) {
    return await this.productsService.removeByCode(code);
  }
}
