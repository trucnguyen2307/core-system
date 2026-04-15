import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseService } from 'src/common/base/base.service';
import { Category } from './entities/category.entity';
import { Repository } from 'typeorm';
import { CreateCategoryDto } from './dto/CreateCategoryDto';
import { UpdateCategoryDto } from './dto/UpdateCategoryDto';

@Injectable()
export class CategoriesService extends BaseService<Category, number> {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {
    super(categoryRepository);
  }

  async findByCode(code: string): Promise<Category> {
    const category = await this.categoryRepository.findOne({ 
      where: { category_code: code } 
    });
    if (!category) throw new BadRequestException(`Không tìm thấy danh mục: ${code}`);
    return category;
  }

  async createCategory(data: CreateCategoryDto): Promise<Category> {
    const existing = await this.categoryRepository.findOne({ 
      where: [{ name: data.name }, { category_code: data.category_code }] 
    });
    if (existing) throw new BadRequestException('Tên hoặc mã danh mục đã tồn tại');
    
    const category = this.categoryRepository.create(data);
    return await this.categoryRepository.save(category);
  }

  async updateByCode(code: string, data: UpdateCategoryDto): Promise<Category> {
    const category = await this.findByCode(code);
    Object.assign(category, data);
    return await this.categoryRepository.save(category);
  }

  async removeByCode(code: string): Promise<any> {
    const category = await this.findByCode(code);
    return await this.delete(category.id);
  }
}