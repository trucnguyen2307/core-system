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
        { name: 'About Us', type: ArticleType.ARTICLE },
        { name: 'Featured Products 2026', type: ArticleType.ARTICLE },
        { name: 'Historical Milestones', type: ArticleType.TIMELINE },
        {
          name: 'Donec commo is vulputate',
          type: ArticleType.BLOG,
          description:
            'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec faucibus maximus vehicula. tellus vel tristique posuere.',
          image: 'images/history-img.jpg',
          sort: 1,
        },
        {
          name: 'Sed feugiat tellus vel tristique',
          type: ArticleType.BLOG,
          description:
            'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec faucibus maximus. Sed feugiat, tellus vel tristique posuere.',
          image: 'images/about-img.jpg',
          sort: 2,
        },
        {
          name: 'Consectetur adipiscing elit',
          type: ArticleType.BLOG,
          description:
            'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec faucibus maximus vehicula. Sed feugiat, tellus vel tristique posuere.',
          image: 'images/custom-img.jpg',
          sort: 3,
        },
      ];

      for (const item of articles) {
        const article = this.articleRepository.create(item);
        await this.articleRepository.save(article);
      }
      console.log('Seeded Articles successfully');
    }
  }
}
