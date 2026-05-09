import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from 'src/modules/admin/products/entities/product.entity';
import { Category } from 'src/modules/admin/categories/entities/category.entity';

@Injectable()
export class ProductsSeed {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,

    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
  ) {}

  async run(): Promise<void> {
    const count = await this.productRepo.count();
    if (count > 0) return;

    const giftCategory = await this.categoryRepo.findOneBy({
      category_code: 'GA',
    });
    const bagCategory = await this.categoryRepo.findOneBy({
      category_code: 'HB',
    });

    if (!giftCategory || !bagCategory) {
      console.log('Please run CategoriesSeed first or check GA, HB codes!');
      return;
    }

    const rawProducts = [
      {
        name: 'Aura Art Statue',
        description: 'Handcrafted stone statue in minimalist style.',
        price: 1500000,
        stock: 10,
        product_code: 'GA00001',
        category_id: giftCategory.id,
        image_url:
          'https://images.unsplash.com/photo-1513519245088-0e12902e35ca',
        isActive: true,
      },
      {
        name: 'Éternelle Noir Handbag',
        description: 'Premium glossy black leather bag.',
        price: 4500000,
        stock: 5,
        product_code: 'HB00001',
        category_id: bagCategory.id,
        image_url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa',
        isActive: true,
      },
      {
        name: 'Minimalist Wall Painting',
        description: 'Hand-painted black and white artwork.',
        price: 2200000,
        stock: 3,
        product_code: 'GA00002',
        category_id: giftCategory.id,
        image_url:
          'https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3',
        isActive: true,
      },
    ];

    const products = this.productRepo.create(rawProducts);
    await this.productRepo.save(products);

    console.log('Seed Products for Éternelle successfully!');
  }
}
