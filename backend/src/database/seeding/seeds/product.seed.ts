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
      console.log('Please run CategoriesSeed before ProductSeed.');
      return;
    }

    const getCat = (code: string) =>
      categories.find((category) => category.category_code === code);

    const productImage = (fileName: string) => `assets/products/${fileName}`;

    const productsData: Partial<Product>[] = [
      {
        product_code: 'BP00001',
        name: 'Muse Botanical Perfume',
        description: 'A refined floral fragrance with a soft natural finish.',
        price: 3000000,
        stock: 50,
        category: getCat('BP'),
        image_url: productImage('beauty-product-1.jpg'),
        isActive: true,
      },
      {
        product_code: 'BP00002',
        name: 'Velvet Silk Lipstick',
        description: 'A hydrating matte lipstick with a deep red tone.',
        price: 11250000,
        stock: 120,
        category: getCat('BP'),
        image_url: productImage('beauty-product-2.jpg'),
        isActive: true,
      },
      {
        product_code: 'BP00003',
        name: 'Night Repair Face Cream',
        description: 'A rich night cream for deep skin recovery and moisture.',
        price: 21250000,
        stock: 40,
        category: getCat('BP'),
        image_url: productImage('beauty-product-3.jpg'),
        isActive: true,
      },
      {
        product_code: 'BP00004',
        name: 'Green Tea Facial Cleanser',
        description: 'A gentle daily cleanser for fresh and balanced skin.',
        price: 6250000,
        stock: 150,
        category: getCat('BP'),
        image_url: productImage('beauty-product-4.jpg'),
        isActive: true,
      },
      {
        product_code: 'BP00005',
        name: 'Mineral Clay Face Mask',
        description: 'A purifying clay mask that helps control excess oil.',
        price: 8000000,
        stock: 80,
        category: getCat('BP'),
        image_url: productImage('beauty-product-5.jpg'),
        isActive: true,
      },
      {
        product_code: 'GC00001',
        name: 'Birthday Pop-Up Card',
        description: 'A detailed pop-up greeting card for birthday gifts.',
        price: 875000,
        stock: 200,
        category: getCat('GC'),
        image_url: productImage('greating-card-1.jpg'),
        isActive: true,
      },
      {
        product_code: 'GC00002',
        name: 'Rustic Wedding Card',
        description: 'A kraft paper wedding card with a warm handcrafted look.',
        price: 375000,
        stock: 500,
        category: getCat('GC'),
        image_url: productImage('greating-card-2.jpg'),
        isActive: true,
      },
      {
        product_code: 'GC00003',
        name: 'Christmas Tree Card',
        description: 'A festive greeting card with a layered seasonal design.',
        price: 1125000,
        stock: 150,
        category: getCat('GC'),
        image_url: productImage('greating-card-3.jpg'),
        isActive: true,
      },
      {
        product_code: 'GC00004',
        name: 'Gold Foil Thank You Card',
        description:
          'An elegant thank you card finished with gold foil accents.',
        price: 625000,
        stock: 300,
        category: getCat('GC'),
        image_url: productImage('greating-card-4.jpg'),
        isActive: true,
      },
      {
        product_code: 'GC00005',
        name: 'Valentine Heart Card',
        description:
          'A romantic heart card for anniversary and Valentine gifts.',
        price: 750000,
        stock: 100,
        category: getCat('GC'),
        image_url: productImage('greating-card-5.jpg'),
        isActive: true,
      },
      {
        product_code: 'HB00001',
        name: 'Classic Leather Handbag',
        description: 'A structured handbag with a clean everyday silhouette.',
        price: 6250000,
        stock: 10,
        category: getCat('HB'),
        image_url: productImage('hand-bag-1.jpg'),
        isActive: true,
      },
      {
        product_code: 'HB00002',
        name: 'Canvas Market Tote',
        description: 'A lightweight tote bag for daily errands and casual use.',
        price: 3750000,
        stock: 100,
        category: getCat('HB'),
        image_url: productImage('hand-bag-2.jpg'),
        isActive: true,
      },
      {
        product_code: 'HB00003',
        name: 'Waterproof Laptop Backpack',
        description:
          'A modern backpack with laptop storage and water resistance.',
        price: 21250000,
        stock: 25,
        category: getCat('HB'),
        image_url: productImage('hand-bag-3.jpg'),
        isActive: true,
      },
      {
        product_code: 'HB00004',
        name: 'Mini Crossbody Bag',
        description: 'A compact crossbody bag for light and convenient carry.',
        price: 11250000,
        stock: 40,
        category: getCat('HB'),
        image_url: productImage('hand-bag-4.jpg'),
        isActive: true,
      },
      {
        product_code: 'HB00005',
        name: 'Woven Summer Bag',
        description: 'A woven handbag with a relaxed warm-weather style.',
        price: 8750000,
        stock: 60,
        category: getCat('HB'),
        image_url: productImage('hand-bag-5.jpg'),
        isActive: true,
      },
      {
        product_code: 'LW00001',
        name: 'Slim Leather Wallet',
        description: 'A slim leather wallet made for simple everyday carry.',
        price: 16250000,
        stock: 30,
        category: getCat('LW'),
        image_url: productImage('leather-wallet-1.jpg'),
        isActive: true,
      },
      {
        product_code: 'LW00002',
        name: 'Bifold Leather Wallet',
        description:
          'A classic bifold wallet with clean stitching and card slots.',
        price: 11250000,
        stock: 50,
        category: getCat('LW'),
        image_url: productImage('leather-wallet-2.jpg'),
        isActive: true,
      },
      {
        product_code: 'LW00003',
        name: 'Zip Leather Wallet',
        description:
          'A secure zip wallet for cards, cash, and small essentials.',
        price: 21250000,
        stock: 20,
        category: getCat('LW'),
        image_url: productImage('leather-wallet-3.jpg'),
        isActive: true,
      },
      {
        product_code: 'LW00004',
        name: 'Minimal Card Holder',
        description: 'A compact leather card holder with a clean profile.',
        price: 6250000,
        stock: 45,
        category: getCat('LW'),
        image_url: productImage('leather-wallet-4.jpg'),
        isActive: true,
      },
      {
        product_code: 'LW00005',
        name: 'Long Leather Wallet',
        description:
          'A long wallet with generous card storage and a refined finish.',
        price: 3750000,
        stock: 100,
        category: getCat('LW'),
        image_url: productImage('leather-wallet-5.jpg'),
        isActive: true,
      },
      {
        product_code: 'ST00001',
        name: 'Dedicated watercolor set',
        description: 'Box of 24 sharp colors for artists',
        price: 3000000,
        stock: 99,
        category: getCat('ST'),
        image_url: productImage('dedicated-watercolor-set.jpg'),
        isActive: true,
      },
      {
        product_code: 'ST00002',
        name: 'Wooden pen shelf',
        description: 'Natural wood desk tray',
        price: 750000,
        stock: 93,
        category: getCat('ST'),
        image_url: productImage('wooden-pen-shelf.jpg'),
        isActive: true,
      },
      {
        product_code: 'ST00003',
        name: 'Paint brush set of 10',
        description: 'Soft non-shedding bristles for acrylic colors',
        price: 725000,
        stock: 33,
        category: getCat('ST'),
        image_url: productImage('paint-brush-set.jpg'),
        isActive: true,
      },
      {
        product_code: 'ST00004',
        name: 'Name engraved pen',
        description: 'Luxury metal pen as a gift',
        price: 800000,
        stock: 39,
        category: getCat('ST'),
        image_url: productImage('name-engraved-pen.jpg'),
        isActive: true,
      },
      {
        product_code: 'ST00005',
        name: 'Namecard holder',
        description: 'Aluminum alloy leather-wrapped box',
        price: 497500,
        stock: 200,
        category: getCat('ST'),
        image_url: productImage('namecard-holder.jpg'),
        isActive: true,
      },
      {
        product_code: 'ST00006',
        name: 'Classic ballpoint pen',
        description: 'Smooth writing pen with comfortable grip',
        price: 300000,
        stock: 120,
        category: getCat('ST'),
        image_url: productImage('classic-ballpoint-pen.jpg'),
        isActive: true,
      },
      {
        product_code: 'ST00007',
        name: 'Mechanical pencil',
        description: 'Refillable pencil with precise fine tip',
        price: 450000,
        stock: 74,
        category: getCat('ST'),
        image_url: productImage('mechanical-pencil.jpg'),
        isActive: true,
      },
      {
        product_code: 'ST00008',
        name: 'Sticky note pad',
        description: 'Colorful self-adhesive notes for reminders and planning',
        price: 250000,
        stock: 150,
        category: getCat('ST'),
        image_url: productImage('sticky-note-pad.jpg'),
        isActive: true,
      },
      {
        product_code: 'GA00001',
        name: 'Handmade ceramic statue',
        description: 'High-end decorative art items',
        price: 547500,
        stock: 199,
        category: getCat('GA'),
        image_url: productImage('handmade-ceramic-statue.jpg'),
        isActive: true,
      },
      {
        product_code: 'GA00002',
        name: 'Classic Wooden Music Box',
        description: 'Manual wind-up music box',
        price: 4975000,
        stock: 32,
        category: getCat('GA'),
        image_url: productImage('classic-wooden-music-box.jpg'),
        isActive: true,
      },
      {
        product_code: 'GA00003',
        name: 'Crystal vase',
        description: 'Exquisitely carved flower vase',
        price: 3600000,
        stock: 55,
        category: getCat('GA'),
        image_url: productImage('crystal-vase.jpg'),
        isActive: true,
      },
      {
        product_code: 'GA00004',
        name: 'Moving sand painting',
        description: 'Desk decorations reduce stress',
        price: 3875000,
        stock: 31,
        category: getCat('GA'),
        image_url: productImage('moving-sand-painting.jpg'),
        isActive: true,
      },
      {
        product_code: 'GA00005',
        name: '3D Moon Night Light',
        description: 'Realistic 3D printed decorative LED lights',
        price: 7475000,
        stock: 99,
        category: getCat('GA'),
        image_url: productImage('3d-moon-night-light.jpg'),
        isActive: true,
      },
    ];

    const validProducts = productsData.filter((product) => product.category);

    await this.productRepo.save(this.productRepo.create(validProducts));

    console.log(`Seeded ${validProducts.length} products successfully.`);
  }
}
