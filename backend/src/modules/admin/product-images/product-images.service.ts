import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseService } from 'src/common/base/base.service';
import { DeepPartial, Repository } from 'typeorm';
import { UploadImageService } from 'src/modules/upload-image/upload-image.service';
import { ProductImage } from './entities/product-image.entity';
import { CreateProductImageDto } from './dto/CreateProductImageDto';
import { UpdateProductImageDto } from './dto/UpdateProductImageDto';

@Injectable()
export class ProductImagesService extends BaseService<ProductImage, number> {
  constructor(
    @InjectRepository(ProductImage)
    private readonly productImageRepo: Repository<ProductImage>,
    private readonly uploadImageService: UploadImageService,
  ) {
    super(productImageRepo);
  }

  async createProductImage(
    dto: CreateProductImageDto,
    folder: string,
  ): Promise<ProductImage> {
    const imagePath = await this.resolveImagePath(dto.image_url, folder);

    const entity: DeepPartial<ProductImage> = {
      product_id: Number(dto.product_id),
      image_url: imagePath,
    };

    return this.productImageRepo.save(this.productImageRepo.create(entity));
  }

  async updateProductImage(
    id: number,
    dto: UpdateProductImageDto,
    folder: string,
  ): Promise<ProductImage> {
    const existing = await this.productImageRepo.findOneBy({ id });
    if (!existing) throw new BadRequestException('Product image not found');

    const oldImagePath = existing.image_url;
    let newImagePath = existing.image_url;

    if (dto.image_url) {
      newImagePath = await this.resolveImagePath(dto.image_url, folder);
    }

    const saved = await this.productImageRepo.save({
      ...existing,
      ...dto,
      product_id: dto.product_id ? Number(dto.product_id) : existing.product_id,
      image_url: newImagePath,
    });

    if (dto.image_url && oldImagePath && oldImagePath !== newImagePath) {
      this.uploadImageService.deleteFile(oldImagePath);
    }

    return saved;
  }

  override async delete(id: number): Promise<any> {
    const existing = await this.productImageRepo.findOneBy({ id });
    if (existing?.image_url) {
      this.uploadImageService.deleteFile(existing.image_url);
    }

    return super.delete(id);
  }

  private async resolveImagePath(
    image: string | Express.Multer.File,
    folder: string,
  ): Promise<string> {
    if (image && typeof image === 'object' && 'buffer' in image) {
      return this.uploadImageService.upload(image, folder);
    }

    if (typeof image === 'string' && image.trim()) {
      return image;
    }

    throw new BadRequestException('Image is required');
  }
}
