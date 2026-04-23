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

    // Hình ảnh đại diện cho từng danh mục
    const imgGA =
      'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=800&q=80';
    const imgGC =
      'https://images.unsplash.com/photo-1554230505-919a13968970?w=800&q=80';
    const imgHB =
      'https://images.unsplash.com/photo-1584916201218-f4242ceb4809?w=800&q=80';
    const imgBP =
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&q=80';
    const imgST =
      'https://images.unsplash.com/photo-1568225367111-4e7df7d70a31?w=800&q=80';

    // 2. Định nghĩa 30 sản phẩm (6 sản phẩm / 5 danh mục)
    const productsData = [
      // --- Nhóm Gift Articles (GA) ---
      {
        product_code: 'GA00001',
        name: 'Tượng gốm thủ công Bát Tràng',
        description: 'Vật phẩm trang trí nghệ thuật cao cấp.',
        price: 450000,
        stock: 20,
        category: getCat('GA'),
        image_url: imgGA,
        isActive: true,
      },
      {
        product_code: 'GA00002',
        name: 'Hộp nhạc gỗ Cổ điển',
        description: 'Hộp nhạc lên dây cót thủ công.',
        price: 550000,
        stock: 15,
        category: getCat('GA'),
        image_url: imgGA,
        isActive: true,
      },
      {
        product_code: 'GA00003',
        name: 'Bình hoa pha lê',
        description: 'Bình cắm hoa chạm khắc tinh xảo.',
        price: 1200000,
        stock: 8,
        category: getCat('GA'),
        image_url: imgGA,
        isActive: true,
      },
      {
        product_code: 'GA00004',
        name: 'Tranh cát chuyển động',
        description: 'Đồ trang trí bàn làm việc giảm stress.',
        price: 320000,
        stock: 30,
        category: getCat('GA'),
        image_url: imgGA,
        isActive: true,
      },
      {
        product_code: 'GA00005',
        name: 'Đèn ngủ Mặt Trăng 3D',
        description: 'Đèn led trang trí in 3D chân thực.',
        price: 280000,
        stock: 50,
        category: getCat('GA'),
        image_url: imgGA,
        isActive: true,
      },
      {
        product_code: 'GA00006',
        name: 'Tượng Phật trầm hương',
        description: 'Vật phẩm phong thủy bình an.',
        price: 890000,
        stock: 12,
        category: getCat('GA'),
        image_url: imgGA,
        isActive: true,
      },

      // --- Nhóm Greeting Cards (GC) ---
      {
        product_code: 'GC00001',
        name: 'Thiệp 3D Chúc mừng Sinh nhật',
        description: 'Thiệp nghệ thuật cắt laser tinh xảo.',
        price: 35000,
        stock: 200,
        category: getCat('GC'),
        image_url: imgGC,
        isActive: true,
      },
      {
        product_code: 'GC00002',
        name: 'Thiệp cưới Phong cách Mộc',
        description: 'Thiệp giấy kraft vintage đính nơ.',
        price: 15000,
        stock: 500,
        category: getCat('GC'),
        image_url: imgGC,
        isActive: true,
      },
      {
        product_code: 'GC00003',
        name: 'Thiệp Giáng sinh Pop-up',
        description: 'Thiệp nổi cây thông Noel.',
        price: 45000,
        stock: 150,
        category: getCat('GC'),
        image_url: imgGC,
        isActive: true,
      },
      {
        product_code: 'GC00004',
        name: 'Thiệp Cảm ơn ép kim',
        description: 'Thiệp ép nhũ vàng sang trọng.',
        price: 25000,
        stock: 300,
        category: getCat('GC'),
        image_url: imgGC,
        isActive: true,
      },
      {
        product_code: 'GC00005',
        name: 'Thiệp Valentine trái tim',
        description: 'Thiệp kèm phong bì đỏ lãng mạn.',
        price: 30000,
        stock: 100,
        category: getCat('GC'),
        image_url: imgGC,
        isActive: true,
      },
      {
        product_code: 'GC00006',
        name: 'Bộ 10 thiệp trắng DIY',
        description: 'Thiệp trơn để tự trang trí.',
        price: 80000,
        stock: 80,
        category: getCat('GC'),
        image_url: imgGC,
        isActive: true,
      },

      // --- Nhóm Hand Bags (HB) ---
      {
        product_code: 'HB00001',
        name: 'Túi xách da bò Ý',
        description: 'Túi xách thời trang phong cách tối giản.',
        price: 2500000,
        stock: 10,
        category: getCat('HB'),
        image_url: imgHB,
        isActive: true,
      },
      {
        product_code: 'HB00002',
        name: 'Túi Tote vải Canvas',
        description: 'Túi in họa tiết nghệ thuật bảo vệ môi trường.',
        price: 150000,
        stock: 100,
        category: getCat('HB'),
        image_url: imgHB,
        isActive: true,
      },
      {
        product_code: 'HB00003',
        name: 'Balo laptop chống nước',
        description: 'Balo công sở thiết kế hiện đại.',
        price: 850000,
        stock: 25,
        category: getCat('HB'),
        image_url: imgHB,
        isActive: true,
      },
      {
        product_code: 'HB00004',
        name: 'Túi đeo chéo Mini',
        description: 'Túi dạo phố nhỏ gọn tiện lợi.',
        price: 450000,
        stock: 40,
        category: getCat('HB'),
        image_url: imgHB,
        isActive: true,
      },
      {
        product_code: 'HB00005',
        name: 'Túi cói đi biển',
        description: 'Túi đan thủ công vintage.',
        price: 350000,
        stock: 60,
        category: getCat('HB'),
        image_url: imgHB,
        isActive: true,
      },
      {
        product_code: 'HB00006',
        name: 'Clutch cầm tay dạ hội',
        description: 'Ví cầm tay đính đá sang trọng.',
        price: 1100000,
        stock: 15,
        category: getCat('HB'),
        image_url: imgHB,
        isActive: true,
      },

      // --- Nhóm Beauty Products (BP) ---
      {
        product_code: 'BP00001',
        name: 'Nước hoa nghệ thuật Muse',
        description: 'Mùi hương tinh tế chiết xuất từ hoa cỏ tự nhiên.',
        price: 1200000,
        stock: 50,
        category: getCat('BP'),
        image_url: imgBP,
        isActive: true,
      },
      {
        product_code: 'BP00002',
        name: 'Son môi lụa Velvet',
        description: 'Son lì dưỡng ẩm màu đỏ rượu.',
        price: 450000,
        stock: 120,
        category: getCat('BP'),
        image_url: imgBP,
        isActive: true,
      },
      {
        product_code: 'BP00003',
        name: 'Kem dưỡng da ban đêm',
        description: 'Phục hồi và tái tạo da chuyên sâu.',
        price: 850000,
        stock: 40,
        category: getCat('BP'),
        image_url: imgBP,
        isActive: true,
      },
      {
        product_code: 'BP00004',
        name: 'Sữa rửa mặt trà xanh',
        description: 'Làm sạch sâu dịu nhẹ cho da mụn.',
        price: 250000,
        stock: 150,
        category: getCat('BP'),
        image_url: imgBP,
        isActive: true,
      },
      {
        product_code: 'BP00005',
        name: 'Mặt nạ đất sét nham thạch',
        description: 'Hút bã nhờn và se khít lỗ chân lông.',
        price: 320000,
        stock: 80,
        category: getCat('BP'),
        image_url: imgBP,
        isActive: true,
      },
      {
        product_code: 'BP00006',
        name: 'Tinh dầu thơm phòng',
        description: 'Hương sả chanh thư giãn.',
        price: 180000,
        stock: 200,
        category: getCat('BP'),
        image_url: imgBP,
        isActive: true,
      },

      // --- Nhóm Stationery (ST) ---
      {
        product_code: 'ST00001',
        name: 'Sổ tay da thật Handmade',
        description: 'Sổ ghi chép gáy còng cao cấp.',
        price: 650000,
        stock: 30,
        category: getCat('ST'),
        image_url: imgST,
        isActive: true,
      },
      {
        product_code: 'ST00002',
        name: 'Bút ký khắc tên',
        description: 'Bút kim loại sang trọng làm quà tặng.',
        price: 450000,
        stock: 50,
        category: getCat('ST'),
        image_url: imgST,
        isActive: true,
      },
      {
        product_code: 'ST00003',
        name: 'Bộ màu nước chuyên dụng',
        description: 'Hộp 24 màu sắc nét cho họa sĩ.',
        price: 850000,
        stock: 20,
        category: getCat('ST'),
        image_url: imgST,
        isActive: true,
      },
      {
        product_code: 'ST00004',
        name: 'Kệ cắm bút gỗ nghiến',
        description: 'Khay để bàn làm việc bằng gỗ tự nhiên.',
        price: 250000,
        stock: 45,
        category: getCat('ST'),
        image_url: imgST,
        isActive: true,
      },
      {
        product_code: 'ST00005',
        name: 'Hộp đựng namecard',
        description: 'Hộp hợp kim nhôm bọc da.',
        price: 150000,
        stock: 100,
        category: getCat('ST'),
        image_url: imgST,
        isActive: true,
      },
      {
        product_code: 'ST00006',
        name: 'Bộ cọ vẽ 10 cây',
        description: 'Lông mềm không rụng dành cho màu acrylic.',
        price: 220000,
        stock: 60,
        category: getCat('ST'),
        image_url: imgST,
        isActive: true,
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
