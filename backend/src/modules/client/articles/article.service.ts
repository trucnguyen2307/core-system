import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseService } from 'src/common/base/base.service';
import { Article } from 'src/modules/admin/articles/entities/article.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ClientArticlesService extends BaseService<Article> {
  constructor(
    @InjectRepository(Article)
    protected readonly articleRepository: Repository<Article>,
  ) {
    super(articleRepository);
  }
}
