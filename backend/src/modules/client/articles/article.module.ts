import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Article } from 'src/modules/admin/articles/entities/article.entity';
import { ClientArticlesController } from './article.controller';
import { ClientArticlesService } from './article.service';

@Module({
  imports: [TypeOrmModule.forFeature([Article])],
  controllers: [ClientArticlesController],
  providers: [ClientArticlesService],
})
export class ClientArticlesModule {}
