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
        description: 'Souvenir.',
      },
      {
        category_code: 'GC', // Greeting Cards
        name: 'Greeting Cards',
        description: 'Card for holiday, happybirthday.',
      },
      {
        category_code: 'HB', // Hand Bags
        name: 'Hand Bags',
        description: 'Hand bag qualitys.',
      },
      {
        category_code: 'BP', // Beauty Products
        name: 'Beauty Products',
        description: 'Skin care products.',
      },
      {
        category_code: 'ST', // Stationery (Files, Wallets...)
        name: 'Stationery',
        description: 'Stationery',
      },
      {
        category_code: 'PR',
        name: 'Perfume',
        description: 'Perfume woman and man',
      },
      {
        category_code: 'LW',
        name: 'Leather wallet',
        description: 'Leather wallet high quality',
      },
    ];

    const categoryData = rawCategories.map((c) => ({
      ...c,
    }));

    await this.categoryRepo.save(this.categoryRepo.create(categoryData));

    console.log('✅ Seed Categories cho Arts Shop thành công!');
  }
}
