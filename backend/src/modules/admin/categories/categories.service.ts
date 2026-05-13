import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DeepPartial } from 'typeorm';
import { BaseService } from 'src/common/base/base.service';
import { Category } from '../categories/entities/category.entity';
import { UploadImageService } from 'src/modules/upload-image/upload-image.service';
import { CreateCategoryDto } from './dto/CreateCategoryDto';
import { UpdateCategoryDto } from './dto/UpdateCategoryDto';

@Injectable()
export class CategoriesService extends BaseService<Category, number> {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,

    private readonly uploadImageService: UploadImageService,
  ) {
    super(categoryRepository);
  }

  async createCategory(
    dto: CreateCategoryDto,
    folder: string,
  ): Promise<Category> {
    let imagePath: string | undefined;
    const { image_url, isActive, ...categoryData } =
      dto as CreateCategoryDto & {
        isActive?: unknown;
      };

    if (image_url && typeof image_url === 'object' && 'buffer' in image_url) {
      imagePath = await this.uploadImageService.upload(image_url, folder);
    }

    const entity: DeepPartial<Category> = {
      ...categoryData,
      image_url: imagePath,
      isActive: this.parseBoolean(isActive, true),
    };

    return this.categoryRepository.save(this.categoryRepository.create(entity));
  }

  async updateCategory(
    id: number,
    dto: UpdateCategoryDto,
    folder: string,
  ): Promise<Category> {
    const existing = await this.categoryRepository.findOneBy({ id });
    if (!existing) throw new BadRequestException('Product not found');

    let newImagePath = existing.image_url;
    let oldImagePath = existing.image_url;
    const { image_url, isActive, ...categoryData } =
      dto as UpdateCategoryDto & {
        isActive?: unknown;
      };

    if (image_url && typeof image_url === 'object' && 'buffer' in image_url) {
      newImagePath = await this.uploadImageService.upload(image_url, folder);
    }

    const updateData: DeepPartial<Category> = {
      ...existing,
      ...categoryData,
      image_url: newImagePath,
    };

    if (isActive !== undefined) {
      updateData.isActive = this.parseBoolean(isActive, existing.isActive);
    }

    const saved = await this.categoryRepository.save(updateData);

    if (image_url && oldImagePath && oldImagePath !== newImagePath) {
      this.uploadImageService.deleteFile(oldImagePath);
    }

    return saved;
  }

  async deleteCategory(id: number): Promise<void> {
    const product = await this.categoryRepository.findOneBy({ id });

    if (!product) throw new BadRequestException('Product not found');

    if (product.image_url) {
      this.uploadImageService.deleteFile(product.image_url);
    }

    await this.categoryRepository.delete(id);
  }

  async getCategoriesWithProductCount(): Promise<any[]> {
    const sql = `
    SELECT 
      c.id, 
      c.name, 
      c.category_code, 
      c.image_url, 
      c.sort,
      (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) as productCount
    FROM categories c
    WHERE c.deletedAt IS NULL
    ORDER BY c.sort ASC
  `;

    // Chạy lệnh SQL thuần
    const rawData = await this.categoryRepository.query(sql);

    // Ép kiểu cho chắc ăn
    return rawData.map((item) => ({
      ...item,
      productCount: parseInt(item.productCount, 10) || 0,
    }));
  }

  private parseBoolean(value: unknown, defaultValue: boolean): boolean {
    if (value === undefined || value === null || value === '') {
      return defaultValue;
    }

    if (typeof value === 'boolean') {
      return value;
    }

    if (typeof value === 'number') {
      return value === 1;
    }

    if (typeof value === 'string') {
      const normalized = value.trim().toLowerCase();

      if (normalized === 'true' || normalized === '1') {
        return true;
      }

      if (normalized === 'false' || normalized === '0') {
        return false;
      }
    }

    throw new BadRequestException('isActive must be a boolean value');
  }
}
