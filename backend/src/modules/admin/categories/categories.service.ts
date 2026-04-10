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

  // SỬA LỖI 1: Trả về cấu trúc data & meta theo đúng yêu cầu của BaseController
  async findAll(page: number = 1, limit: number = 10) {
    const [data, total] = await this.categoryRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: { id: 'DESC' } as any,
    });

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async createCategory(data: CreateCategoryDto): Promise<Category> {
    const existingCategory = await this.categoryRepository.findOne({ 
      where: { name: data.name } as any
    });
    if (existingCategory) {
      throw new BadRequestException('Tên danh mục này đã tồn tại');
    }
    const category = this.categoryRepository.create(data);
    return await this.categoryRepository.save(category);
  }

  // SỬA LỖI 2: Thêm hàm remove bị thiếu
  async remove(id: number): Promise<void> {
    const category = await this.categoryRepository.findOne({ where: { id } as any });
    if (!category) {
      throw new BadRequestException('Danh mục không tồn tại');
    }
    await this.categoryRepository.remove(category);
  }
// Thêm hàm này vào CategoriesService
async findByCode(code: string): Promise<Category> {
  const category = await this.categoryRepository.findOne({ 
    where: { category_code: code } as any 
  });
  
  if (!category) {
    throw new BadRequestException(`Không tìm thấy danh mục với mã: ${code}`);
  }
  
  return category;
}
async updateByCode(oldCode: string, data: UpdateCategoryDto): Promise<Category> {
  const category = await this.categoryRepository.findOne({ where: { category_code: oldCode } as any });
  if (!category) throw new BadRequestException('Danh mục không tồn tại');

  // Nếu trong data gửi lên có category_code mới và nó khác cái cũ
  if (data.category_code && data.category_code !== oldCode) {
    // Kiểm tra xem mã mới này đã có ai dùng chưa
    const existingCode = await this.categoryRepository.findOne({ where: { category_code: data.category_code } as any });
    if (existingCode) throw new BadRequestException('Mã danh mục này đã tồn tại, vui lòng chọn mã khác');
  }

  Object.assign(category, data);
  return await this.categoryRepository.save(category);
}
// Thêm hàm này vào file categories.service.ts
async removeByCode(code: string): Promise<void> {
  // 1. Tìm danh mục dựa trên category_code
  const category = await this.categoryRepository.findOne({ 
    where: { category_code: code } as any 
  });
  
  // 2. Nếu không thấy thì báo lỗi
  if (!category) {
    throw new BadRequestException(`Không tìm thấy danh mục với mã: ${code}`);
  }
  
  // 3. Thực hiện xóa
  await this.categoryRepository.remove(category);
}
}