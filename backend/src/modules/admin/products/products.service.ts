import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DeepPartial } from 'typeorm';
import { BaseService } from 'src/common/base/base.service';
import { Category } from '../categories/entities/category.entity';
import { CreateProductDto } from './dto/CreateProductDto';
import { UpdateProductDto } from './dto/UpdateProductDto';
import { Product } from './entities/product.entity';
import { UploadImageService } from 'src/modules/upload-image/upload-image.service';

@Injectable()
export class ProductsService extends BaseService<Product, number> {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,

    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,

    private readonly uploadImageService: UploadImageService,
  ) {
    super(productRepo);
  }

  async createProduct(dto: CreateProductDto, folder: string): Promise<Product> {
    const category = await this.categoryRepo.findOneBy({ id: dto.category_id });
    if (!category) throw new BadRequestException('Category not found');

    const productCode = await this.generateProductCode(category);

    let imagePath: string | undefined = this.normalizeUploadedImageUrl(
      dto.image_url as unknown as string | undefined,
    );

    if (
      dto.image_url &&
      typeof dto.image_url === 'object' &&
      'buffer' in dto.image_url
    ) {
      imagePath = await this.uploadImageService.upload(dto.image_url, folder);
    }

    const entity: DeepPartial<Product> = {
      ...dto,
      product_code: productCode,
      image_url: imagePath,
    };

    return this.productRepo.save(this.productRepo.create(entity));
  }

  async updateProduct(
    id: number,
    dto: UpdateProductDto,
    folder: string,
  ): Promise<Product> {
    const existing = await this.productRepo.findOneBy({ id });
    if (!existing) throw new BadRequestException('Product not found');

    const oldImagePath =
      this.normalizeUploadedImageUrl(existing.image_url) ?? existing.image_url;
    let newImagePath = oldImagePath;

    if (
      dto.image_url &&
      typeof dto.image_url === 'object' &&
      'buffer' in dto.image_url
    ) {
      newImagePath = await this.uploadImageService.upload(
        dto.image_url,
        folder,
      );
    } else if (typeof dto.image_url === 'string') {
      newImagePath = this.normalizeUploadedImageUrl(dto.image_url) ?? dto.image_url;
    }

    const saved = await this.productRepo.save({
      ...existing,
      ...dto,
      image_url: newImagePath,
    });

    return saved;
  }

  async deleteProduct(id: number): Promise<void> {
    const product = await this.productRepo.findOneBy({ id });

    if (!product) throw new BadRequestException('Product not found');

    if (product.image_url) {
      this.uploadImageService.deleteFile(product.image_url);
    }

    await this.productRepo.delete(id);
  }

  async generateCodeByCategoryId(categoryId: number): Promise<string> {
    const category = await this.categoryRepo.findOneBy({ id: categoryId });
    if (!category) throw new BadRequestException('Category not found');

    return this.generateProductCode(category);
  }

  private async generateProductCode(category: Category): Promise<string> {
    const lastProduct = await this.productRepo
      .createQueryBuilder('p')
      .where('p.category_id = :id', { id: category.id })
      .orderBy('p.id', 'DESC')
      .getOne();

    let nextNumber = 1;

    if (lastProduct?.product_code) {
      const match = lastProduct.product_code.match(/\d+$/);
      if (match) {
        nextNumber = Number(match[0]) + 1;
      }
    }

    const padded = nextNumber.toString().padStart(5, '0');

    return `${category.category_code}${padded}`;
  }

  private normalizeUploadedImageUrl(value?: string): string | undefined {
    if (!value || typeof value !== 'string') return undefined;

    const withoutOrigin = value.replace(/^https?:\/\/[^/]+/i, '');
    const normalized = withoutOrigin.replace(/^\/+/, '');

    if (!normalized.startsWith('uploads/')) {
      return value;
    }

    return normalized;
  }
}
