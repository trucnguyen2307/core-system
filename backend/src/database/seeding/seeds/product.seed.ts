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

    const categories = await this.categoryRepo.find();
    if (categories.length === 0) {
      console.log('Please run CategoriesSeed before running ProductSeed!');
      return;
    }

    const getCat = (code: string) =>
      categories.find((c) => c.category_code === code);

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

    const productsData = [
      {
        product_code: 'GA00001',
        name: 'Bat Trang Handmade Ceramic Statue',
        description: 'High-end artistic decorative item.',
        price: 450000,
        stock: 20,
        category: getCat('GA'),
        image_url: imgGA,
        isActive: true,
      },
      {
        product_code: 'GA00002',
        name: 'Classic Wooden Music Box',
        description: 'Hand-cranked music box.',
        price: 550000,
        stock: 15,
        category: getCat('GA'),
        image_url: imgGA,
        isActive: true,
      },
      {
        product_code: 'GA00003',
        name: 'Crystal Flower Vase',
        description: 'Finely engraved flower vase.',
        price: 1200000,
        stock: 8,
        category: getCat('GA'),
        image_url: imgGA,
        isActive: true,
      },
      {
        product_code: 'GA00004',
        name: 'Moving Sand Art Frame',
        description: 'Desk decoration for stress relief.',
        price: 320000,
        stock: 30,
        category: getCat('GA'),
        image_url: imgGA,
        isActive: true,
      },
      {
        product_code: 'GA00005',
        name: '3D Moon Night Lamp',
        description: 'Realistic 3D printed LED decorative lamp.',
        price: 280000,
        stock: 50,
        category: getCat('GA'),
        image_url: imgGA,
        isActive: true,
      },
      {
        product_code: 'GA00006',
        name: 'Agarwood Buddha Statue',
        description: 'Feng shui item for peace and calm.',
        price: 890000,
        stock: 12,
        category: getCat('GA'),
        image_url: imgGA,
        isActive: true,
      },
      {
        product_code: 'GC00001',
        name: '3D Birthday Greeting Card',
        description: 'Laser-cut artistic card.',
        price: 35000,
        stock: 200,
        category: getCat('GC'),
        image_url: imgGC,
        isActive: true,
      },
      {
        product_code: 'GC00002',
        name: 'Rustic Wedding Card',
        description: 'Vintage kraft paper card with ribbon.',
        price: 15000,
        stock: 500,
        category: getCat('GC'),
        image_url: imgGC,
        isActive: true,
      },
      {
        product_code: 'GC00003',
        name: 'Christmas Pop-up Card',
        description: 'Pop-up Christmas tree design.',
        price: 45000,
        stock: 150,
        category: getCat('GC'),
        image_url: imgGC,
        isActive: true,
      },
      {
        product_code: 'GC00004',
        name: 'Foil Thank You Card',
        description: 'Elegant gold foil card.',
        price: 25000,
        stock: 300,
        category: getCat('GC'),
        image_url: imgGC,
        isActive: true,
      },
      {
        product_code: 'GC00005',
        name: 'Valentine Heart Card',
        description: 'Romantic red envelope card.',
        price: 30000,
        stock: 100,
        category: getCat('GC'),
        image_url: imgGC,
        isActive: true,
      },
      {
        product_code: 'GC00006',
        name: 'DIY Blank Card Set (10 pcs)',
        description: 'Plain cards for custom decoration.',
        price: 80000,
        stock: 80,
        category: getCat('GC'),
        image_url: imgGC,
        isActive: true,
      },
      {
        product_code: 'HB00001',
        name: 'Italian Leather Handbag',
        description: 'Minimalist fashion handbag.',
        price: 2500000,
        stock: 10,
        category: getCat('HB'),
        image_url: imgHB,
        isActive: true,
      },
      {
        product_code: 'HB00002',
        name: 'Canvas Tote Bag',
        description: 'Eco-friendly artistic printed bag.',
        price: 150000,
        stock: 100,
        category: getCat('HB'),
        image_url: imgHB,
        isActive: true,
      },
      {
        product_code: 'HB00003',
        name: 'Waterproof Laptop Backpack',
        description: 'Modern office backpack.',
        price: 850000,
        stock: 25,
        category: getCat('HB'),
        image_url: imgHB,
        isActive: true,
      },
      {
        product_code: 'HB00004',
        name: 'Mini Crossbody Bag',
        description: 'Compact and convenient street bag.',
        price: 450000,
        stock: 40,
        category: getCat('HB'),
        image_url: imgHB,
        isActive: true,
      },
      {
        product_code: 'HB00005',
        name: 'Straw Beach Bag',
        description: 'Handwoven vintage bag.',
        price: 350000,
        stock: 60,
        category: getCat('HB'),
        image_url: imgHB,
        isActive: true,
      },
      {
        product_code: 'HB00006',
        name: 'Evening Clutch Bag',
        description: 'Elegant jeweled clutch.',
        price: 1100000,
        stock: 15,
        category: getCat('HB'),
        image_url: imgHB,
        isActive: true,
      },
      {
        product_code: 'BP00001',
        name: 'Muse Artistic Perfume',
        description: 'Elegant fragrance from natural flowers.',
        price: 1200000,
        stock: 50,
        category: getCat('BP'),
        image_url: imgBP,
        isActive: true,
      },
      {
        product_code: 'BP00002',
        name: 'Velvet Matte Lipstick',
        description: 'Moisturizing matte lipstick in wine red.',
        price: 450000,
        stock: 120,
        category: getCat('BP'),
        image_url: imgBP,
        isActive: true,
      },
      {
        product_code: 'BP00003',
        name: 'Night Repair Cream',
        description: 'Deep skin restoration treatment.',
        price: 850000,
        stock: 40,
        category: getCat('BP'),
        image_url: imgBP,
        isActive: true,
      },
      {
        product_code: 'BP00004',
        name: 'Green Tea Cleanser',
        description: 'Gentle deep cleansing for acne skin.',
        price: 250000,
        stock: 150,
        category: getCat('BP'),
        image_url: imgBP,
        isActive: true,
      },
      {
        product_code: 'BP00005',
        name: 'Volcanic Clay Mask',
        description: 'Removes oil and tightens pores.',
        price: 320000,
        stock: 80,
        category: getCat('BP'),
        image_url: imgBP,
        isActive: true,
      },
      {
        product_code: 'BP00006',
        name: 'Aroma Essential Oil',
        description: 'Relaxing lemongrass scent.',
        price: 180000,
        stock: 200,
        category: getCat('BP'),
        image_url: imgBP,
        isActive: true,
      },
      {
        product_code: 'ST00001',
        name: 'Handmade Leather Notebook',
        description: 'Premium ring-bound notebook.',
        price: 650000,
        stock: 30,
        category: getCat('ST'),
        image_url: imgST,
        isActive: true,
      },
      {
        product_code: 'ST00002',
        name: 'Engraved Signature Pen',
        description: 'Luxury metal gift pen.',
        price: 450000,
        stock: 50,
        category: getCat('ST'),
        image_url: imgST,
        isActive: true,
      },
      {
        product_code: 'ST00003',
        name: 'Professional Watercolor Set',
        description: '24 vibrant colors for artists.',
        price: 850000,
        stock: 20,
        category: getCat('ST'),
        image_url: imgST,
        isActive: true,
      },
      {
        product_code: 'ST00004',
        name: 'Wooden Pen Holder',
        description: 'Natural wood desk organizer.',
        price: 250000,
        stock: 45,
        category: getCat('ST'),
        image_url: imgST,
        isActive: true,
      },
      {
        product_code: 'ST00005',
        name: 'Business Card Holder',
        description: 'Aluminum alloy with leather cover.',
        price: 150000,
        stock: 100,
        category: getCat('ST'),
        image_url: imgST,
        isActive: true,
      },
      {
        product_code: 'ST00006',
        name: '10-Piece Paint Brush Set',
        description: 'Soft bristles for acrylic painting.',
        price: 220000,
        stock: 60,
        category: getCat('ST'),
        image_url: imgST,
        isActive: true,
      },
    ];

    const validProducts = productsData.filter((p) => p.category !== undefined);

    await this.productRepo.save(this.productRepo.create(validProducts));

    console.log(
      `Seed ${validProducts.length} Products for Arts Shop successfully!`,
    );
  }
}
