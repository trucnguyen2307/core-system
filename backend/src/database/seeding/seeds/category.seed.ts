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

    const rawCategories: Array<Partial<Category>> = [
      {
        category_code: 'GA',
        name: 'Gift Articles',
        description: 'Souvenirs and artistic items.',
      },
      {
        category_code: 'GC',
        name: 'Greeting Cards',
        description: 'Greeting cards for holidays and birthdays.',
      },
      {
        category_code: 'HB',
        name: 'Hand Bags',
        description: 'High-end fashion handbags.',
      },
      {
        category_code: 'BP',
        name: 'Beauty Products',
        description: 'Beauty care products and cosmetics.',
      },
      {
        category_code: 'ST',
        name: 'Stationery',
        description: 'Office supplies, files, and leather wallets.',
      },
    ];

    const categoryData = rawCategories.map((c) => ({
      ...c,
    }));

    await this.categoryRepo.save(this.categoryRepo.create(categoryData));

    console.log('Seed Categories for Arts Shop successfully!');
  }
}
