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

    if (
      dto.image_url &&
      typeof dto.image_url === 'object' &&
      'buffer' in dto.image_url
    ) {
      imagePath = await this.uploadImageService.upload(dto.image_url, folder);
    }

    const entity: DeepPartial<Category> = {
      ...dto,
      image_url: imagePath,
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

    if (
      dto.image_url &&
      typeof dto.image_url === 'object' &&
      'buffer' in dto.image_url
    ) {
      newImagePath = await this.uploadImageService.upload(
        dto.image_url,
        folder,
      );
    }

    const saved = await this.categoryRepository.save({
      ...existing,
      ...dto,
      image_url: newImagePath,
    });

    if (dto.image_url && oldImagePath && oldImagePath !== newImagePath) {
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

    // Log ra để kiểm chứng xem productCount đã xuất hiện chưa
    console.log('DỮ LIỆU ĐÃ CÓ PRODUCT COUNT:', rawData);

    // Ép kiểu cho chắc ăn
    return rawData.map((item) => ({
      ...item,
      productCount: parseInt(item.productCount, 10) || 0,
    }));
  }
}
