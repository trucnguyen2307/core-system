import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Res,
  UseGuards,
  SetMetadata,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { Response } from 'express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiExcludeEndpoint,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { CreateProductDto } from './dto/CreateProductDto';
import { UpdateProductDto } from './dto/UpdateProductDto';
import { Product } from './entities/product.entity';
import { ProductsService } from './products.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAdminAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-admin.guard';
import { PermissionGuard } from 'src/common/guard/admin/permission.guard';
import { Permissions } from 'src/common/decorators/permission.decorator';
@ApiTags('Admin - Products')
@UseGuards(JwtAdminAuthGuard, PermissionGuard)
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
  @Permissions('CREATE')
  @UseInterceptors(FileInterceptor('image_url'))
  @ApiBody({ type: CreateProductDto })
  async create(
    @Body() dto: CreateProductDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (file) {
      dto.image_url = file;
    }
    console.log(dto);
    return await this.productsService.createProduct(dto, 'products');
  }

  @Put(':id')
  @Permissions('UPDATE')
  @UseInterceptors(FileInterceptor('image_url'))
  @ApiBody({ type: UpdateProductDto })
  async update(
    @Param('id') id: number,
    @Body() dto: UpdateProductDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (file) {
      dto.image_url = file;
    }

    return await this.productsService.updateProduct(id, dto, 'products');
  }

  @Delete(':id')
  @ApiParam({ name: 'id' })
  async delete(@Param('id') id: number) {
    return await this.productsService.delete(id);
  }

  @Get('export')
  @Permissions('LIST')
  @ApiOperation({ summary: 'Export products to Excel' })
  async exportProducts(@Res() res: Response) {
    const products = await this.productsService.find({
      relations: { category: true },
      order: { sort: 'ASC' } as any,
    });

    const flat = products.map((p) => ({
      product_code: p.product_code,
      name: p.name,
      category: (p as any).category?.name ?? '',
      price: p.price,
      stock: p.stock,
      image_url: p.image_url,
      description: p.description,
    }));

    const buffer = await this.productsService.exportToExcel(
      flat,
      {
        product_code: 'Product Code',
        name: 'Product Name',
        category: 'Category',
        price: 'Price (VND)',
        stock: 'Stock',
        image_url: 'Image URL',
        description: 'Description',
      },
      'Products',
    );

    res.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="products.xlsx"',
    });
    res.send(buffer);
  }

  @Get('generate-code/:categoryId')
  async generateCode(@Param('categoryId') categoryId: number) {
    return {
      code: await this.productsService.generateCodeByCategoryId(categoryId),
    };
  }
}
