import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './categories.service';
import { Category } from './entities/category.entity'; // Đảm bảo đúng đường dẫn tới Entity

import { CategoriesSeed } from 'src/database/seeding/seeds/category.seed'; // Import Seeder
@Module({
  imports: [TypeOrmModule.forFeature([Category])],
  controllers: [CategoriesController],
  providers: [CategoriesService, CategoriesSeed], // Thêm vào đây
  exports: [CategoriesService, CategoriesSeed],
})
export class CategoriesModule {}
