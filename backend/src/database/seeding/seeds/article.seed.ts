import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ArticleType } from 'src/common/enums/article-type.enum';
import { Article } from 'src/modules/admin/articles/entities/article.entity';

@Injectable()
export class ArticleSeed {
  constructor(
    @InjectRepository(Article)
    private readonly articleRepository: Repository<Article>,
  ) {}

  async run() {
    const count = await this.articleRepository.count();
    if (count === 0) {
      const articles = [
        { name: 'Về chúng tôi', type: ArticleType.ABOUT },
        { name: 'Sản phẩm nổi bật 2026', type: ArticleType.INTRODUCE },
        { name: 'Cột mốc lịch sử', type: ArticleType.TIMELINE },
      ];

      for (const item of articles) {
        const article = this.articleRepository.create(item);
        await this.articleRepository.save(article);
      }
      console.log('✅ Seeded Articles successfully');
    }
  }
}
