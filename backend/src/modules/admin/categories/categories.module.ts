import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoriesController } from './categories.controller';
import { Category } from './entities/category.entity';
import { CategoriesService } from './categories.service';
import { UploadImageService } from 'src/modules/upload-image/upload-image.service';
@Module({
  imports: [TypeOrmModule.forFeature([Category])],
  controllers: [CategoriesController],
  providers: [CategoriesService, UploadImageService],
  exports: [CategoriesService],
})
export class CategoriesModule {}
