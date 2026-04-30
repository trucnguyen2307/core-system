import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Article } from './entities/article.entity';
import { ArticlesController } from './article.controller';
import { ArticlesService } from './article.service';
import { UploadImageService } from 'src/modules/upload-image/upload-image.service';

@Module({
  imports: [TypeOrmModule.forFeature([Article])],
  controllers: [ArticlesController],
  providers: [ArticlesService, UploadImageService],
  exports: [ArticlesService],
})
export class ArticlesModule {}
