import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Blog } from 'src/modules/admin/blogs/entities/blog.entity';
import { ClientBlogsController } from './blog.controller';
import { ClientBlogsService } from './blog.service';

@Module({
  imports: [TypeOrmModule.forFeature([Blog])],
  controllers: [ClientBlogsController],
  providers: [ClientBlogsService],
})
export class ClientBlogsModule {}
