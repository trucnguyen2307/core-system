import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Blog } from './entities/blog.entity';
import { BlogsController } from './blog.controller';
import { BlogsService } from './blog.service';
import { UploadImageService } from 'src/modules/upload-image/upload-image.service';

@Module({
  imports: [TypeOrmModule.forFeature([Blog])],
  controllers: [BlogsController],
  providers: [BlogsService, UploadImageService],
  exports: [BlogsService],
})
export class BlogsModule {}
