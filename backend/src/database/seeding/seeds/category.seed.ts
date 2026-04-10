import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Category } from 'src/modules/admin/categories/entities/category.entity';
import { Repository } from 'typeorm';

@Injectable()
export class CategoriesSeed {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
  ) {}

  async run(): Promise<void> {
    const count = await this.categoryRepo.count();
    if (count > 0) return;

    // Định nghĩa danh sách dữ liệu theo đúng yêu cầu đề bài Arts Shop
    // category_code phải là 2 ký tự để sau này tạo Product ID (7 chữ số)
    const rawCategories: Array<Partial<Category>> = [
      {
        category_code: 'GA', // Gift Articles
        name: 'Gift Articles',
        description: 'Quà lưu niệm và các vật phẩm nghệ thuật.',
      },
      {
        category_code: 'GC', // Greeting Cards
        name: 'Greeting Cards',
        description: 'Thiệp chúc mừng cho các dịp lễ, sinh nhật.',
      },
      {
        category_code: 'HB', // Hand Bags
        name: 'Hand Bags',
        description: 'Túi xách thời trang cao cấp.',
      },
      {
        category_code: 'BP', // Beauty Products
        name: 'Beauty Products',
        description: 'Sản phẩm chăm sóc sắc đẹp và mỹ phẩm.',
      },
      {
        category_code: 'ST', // Stationery (Files, Wallets...)
        name: 'Stationery',
        description: 'Văn phòng phẩm, tệp hồ sơ và ví da.',
      }
    ];

    const categoryData = rawCategories.map((c) => ({
      ...c,
    }));

    await this.categoryRepo.save(this.categoryRepo.create(categoryData));
    
    console.log('✅ Seed Categories cho Arts Shop thành công!');
  }
}