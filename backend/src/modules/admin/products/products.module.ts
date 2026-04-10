import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { Product } from './entities/product.entity'; // Đảm bảo đường dẫn đúng
import { Category } from '../categories/entities/category.entity'; // Import Category để dùng trong logic sinh ID

@Module({
  imports: [
    // Khai báo các Entity sẽ sử dụng trong module này
    TypeOrmModule.forFeature([Product, Category])
  ],
  controllers: [ProductsController],
  providers: [ProductsService],
  // Export ProductsService nếu sau này bạn cần dùng ở Module khác (như Orders)
  exports: [ProductsService]
})
export class ProductsModule {}