import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from 'src/modules/admin/products/entities/product.entity';
import { Category } from 'src/modules/admin/categories/entities/category.entity';

@Injectable()
export class ProductSeed {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
  ) {}

  async run(): Promise<void> {
    const count = await this.productRepo.count();
    if (count > 0) return;

    // 1. Lấy tất cả categories để map dữ liệu
    const categories = await this.categoryRepo.find();
    if (categories.length === 0) {
      console.log('⚠️ Hãy chạy CategoriesSeed trước khi chạy ProductSeed!');
      return;
    }

    // Hàm phụ trợ để tìm category theo mã code
    const getCat = (code: string) =>
      categories.find((c) => c.category_code === code);

    // 2. Định nghĩa danh sách sản phẩm mẫu tương ứng với các nhóm Arts Shop
    const productsData = [
      // Nhóm Gift Articles (GA)
      {
        product_code: 'GA00001',
        name: 'Tượng gốm thủ công Bát Tràng',
        description: 'Vật phẩm trang trí nghệ thuật cao cấp.',
        price: 450000,
        stock: 20,
        category: getCat('GA'),
      },
      // Nhóm Greeting Cards (GC)
      {
        product_code: 'GC00001',
        name: 'Thiệp 3D Chúc mừng Sinh nhật',
        description: 'Thiệp nghệ thuật cắt laser tinh xảo.',
        price: 35000,
        stock: 200,
        category: getCat('GC'),
      },
      // Nhóm Hand Bags (HB)
      {
        product_code: 'HB00001',
        name: 'Túi xách da bò Ý',
        description: 'Túi xách thời trang phong cách tối giản.',
        price: 2500000,
        stock: 10,
        category: getCat('HB'),
      },
      // Nhóm Beauty Products (BP)
      {
        product_code: 'BP00001',
        name: 'Nước hoa nghệ thuật Muse',
        description: 'Mùi hương tinh tế chiết xuất từ hoa cỏ tự nhiên.',
        price: 1200000,
        stock: 50,
        category: getCat('BP'),
      },
      // Nhóm Stationery (ST)
      {
        product_code: 'ST00001',
        name: 'Ví da handmade ST',
        description: 'Ví da thật khâu tay tỉ mỉ.',
        price: 850000,
        stock: 30,
        category: getCat('ST'),
      },
    ];

    // 3. Loại bỏ các sản phẩm bị null category (nếu có lỗi map)
    const validProducts = productsData.filter((p) => p.category !== undefined);

    await this.productRepo.save(this.productRepo.create(validProducts));

    console.log(
      `✅ Seed ${validProducts.length} Products cho Arts Shop thành công!`,
    );
  }
}
