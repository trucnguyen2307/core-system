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
    if (count > 0) return;

    const articleImage = (fileName: string) => `uploads/articles/${fileName}`;

    const articles: Partial<Article>[] = [
      {
        name: 'About Us',
        type: ArticleType.ARTICLE,
        description:
          'Boshop is a trusted online destination specializing in high-quality stationery and thoughtful gift items. We offer a wide range of products designed to inspire creativity, enhance productivity, and bring joy to everyday moments, from stylish notebooks and office essentials to unique, meaningful gifts for every occasion.',
        image: articleImage('about-us.jpg'),
        sort: 1,
      },
      {
        name: 'Timeline History Shop',
        type: ArticleType.TIMELINE,
        description:
          'Year 1: Foundation and Launch. Boshop was established with a clear vision: to become a reliable online destination for stationery and gift products. The website officially launched with a curated selection of office supplies and creative items. Year 2: Product Expansion. Boshop expanded its catalog with stylish stationery, personalized gifts, and seasonal collections while improving the customer experience.',
        sort: 1,
      },
      {
        name: 'Donec commo is vulputate',
        type: ArticleType.BLOG,
        description:
          'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec faucibus maximus vehicula. Tellus vel tristique posuere.',
        image: articleImage('news-1.jpg'),
        sort: 1,
      },
      {
        name: 'Sed feugiat tellus vel tristique',
        type: ArticleType.BLOG,
        description:
          'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec faucibus maximus. Sed feugiat, tellus vel tristique posuere.',
        image: articleImage('news-2.jpg'),
        sort: 2,
      },
      {
        name: 'Consectetur adipiscing elit',
        type: ArticleType.BLOG,
        description:
          'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec faucibus maximus vehicula. Sed feugiat, tellus vel tristique posuere.',
        image: articleImage('news-3.jpg'),
        sort: 3,
      },
    ];

    await this.articleRepository.save(this.articleRepository.create(articles));

    console.log(`Seeded ${articles.length} articles successfully.`);
  }
}
