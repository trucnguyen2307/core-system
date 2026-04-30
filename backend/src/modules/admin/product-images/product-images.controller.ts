import {
  Body,
  Controller,
  Param,
  Post,
  Put,
  SetMetadata,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiParam, ApiTags } from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { JwtAdminAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-admin.guard';
import { PermissionGuard } from 'src/common/guard/admin/permission.guard';
import { Permissions } from 'src/common/decorators/permission.decorator';
import { ProductImage } from './entities/product-image.entity';
import { CreateProductImageDto } from './dto/CreateProductImageDto';
import { UpdateProductImageDto } from './dto/UpdateProductImageDto';
import { ProductImagesService } from './product-images.service';

@ApiTags('Admin - Product Images')
@UseGuards(JwtAdminAuthGuard, PermissionGuard)
@SetMetadata('entity', 'PRODUCT')
@Controller('admin/product-images')
export class ProductImagesController extends BaseController<
  ProductImage,
  CreateProductImageDto,
  UpdateProductImageDto,
  number
> {
  constructor(private readonly productImagesService: ProductImagesService) {
    super(productImagesService, 'Product Image');
  }

  protected override getSearchFields(): (keyof ProductImage)[] {
    return ['image_url'];
  }

  protected override getFindAllOptions() {
    return {
      relations: ['product'],
    };
  }

  protected override getFindOneOptions(id: number) {
    return {
      where: { id },
      relations: ['product'],
    };
  }

  @Post()
  @Permissions('CREATE')
  @UseInterceptors(FileInterceptor('image_url'))
  @ApiBody({ type: CreateProductImageDto })
  async create(
    @Body() dto: CreateProductImageDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (file) {
      dto.image_url = file;
    }

    return await this.productImagesService.createProductImage(dto, 'products');
  }

  @Put(':id')
  @Permissions('UPDATE')
  @UseInterceptors(FileInterceptor('image_url'))
  @ApiParam({ name: 'id' })
  @ApiBody({ type: UpdateProductImageDto })
  async update(
    @Param('id') id: number,
    @Body() dto: UpdateProductImageDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (file) {
      dto.image_url = file;
    }

    return await this.productImagesService.updateProductImage(
      id,
      dto,
      'products',
    );
  }
}
