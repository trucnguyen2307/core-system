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

    // 1. Tìm danh mục (Lưu ý: category_code phải khớp với CategoriesSeed của bạn)
    const giftCategory = await this.categoryRepo.findOneBy({ category_code: 'GA' });
    const bagCategory = await this.categoryRepo.findOneBy({ category_code: 'HB' });

    if (!giftCategory || !bagCategory) {
      console.log('⚠️ Hãy chạy CategoriesSeed trước hoặc kiểm tra lại mã GA, HB!');
      return;
    }

    // 2. Tạo danh sách sản phẩm mẫu khớp với Entity
    const rawProducts = [
      {
        name: 'Tượng nghệ thuật Aura',
        description: 'Tượng đá thủ công phong cách tối giản.',
        price: 1500000,
        stock: 10,
        product_code: 'GA00001',
        category_id: giftCategory.id, // Dùng ID thay vì gán cả object
        image_url: 'https://images.unsplash.com/photo-1513519245088-0e12902e35ca', // Ảnh tối giản
        isActive: true,
      },
      {
        name: 'Túi xách Éternelle Noir',
        description: 'Túi da đen bóng cao cấp.',
        price: 4500000,
        stock: 5,
        product_code: 'HB00001',
        category_id: bagCategory.id,
        image_url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa',
        isActive: true,
      },
      {
        name: 'Tranh treo tường Minimalist',
        description: 'Tranh vẽ tay tone đen trắng.',
        price: 2200000,
        stock: 3,
        product_code: 'GA00002',
        category_id: giftCategory.id,
        image_url: 'https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3',
        isActive: true,
      }
    ];

    // Dùng create và save để đảm bảo các Decorator như @CreateDateColumn hoạt động
    const products = this.productRepo.create(rawProducts);
    await this.productRepo.save(products);
    
    console.log('✅ Seed Products cho Éternelle thành công!');
  }
}