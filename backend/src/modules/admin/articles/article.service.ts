import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { Article } from './entities/article.entity';
import { BaseService } from 'src/common/base/base.service';
import { ArticleType } from 'src/common/enums/article-type.enum';
import { UploadImageService } from 'src/modules/upload-image/upload-image.service';

@Injectable()
export class ArticlesService extends BaseService<Article> {
  constructor(
    @InjectRepository(Article)
    protected readonly articleRepository: Repository<Article>,
    private readonly uploadImageService: UploadImageService,
  ) {
    super(articleRepository);
  }

  async findByType(type: ArticleType): Promise<Article[]> {
    return await this.articleRepository.find({ where: { type } });
  }

  async createArticle(dto: any, folder: string): Promise<Article> {
    let imagePath = dto.image;
    if (dto.image && typeof dto.image === 'object' && 'buffer' in dto.image) {
      imagePath = await this.uploadImageService.upload(dto.image, folder);
    }

    const entity: DeepPartial<Article> = {
      ...dto,
      image: imagePath || undefined,
    };

    return this.articleRepository.save(this.articleRepository.create(entity));
  }

  async updateArticle(id: number, dto: any, folder: string): Promise<Article> {
    const existing = await this.articleRepository.findOneBy({ id } as any);
    if (!existing) throw new BadRequestException('Article not found');

    let newImagePath = existing.image;
    let oldImagePath = existing.image;
    if (dto.image && typeof dto.image === 'object' && 'buffer' in dto.image) {
      newImagePath = await this.uploadImageService.upload(dto.image, folder);
    } else if (dto.image !== undefined) {
      newImagePath = dto.image;
    }

    const saved = await this.articleRepository.save({
      ...existing,
      ...dto,
      image: newImagePath,
    });

    if (dto.image && oldImagePath && oldImagePath !== newImagePath) {
      this.uploadImageService.deleteFile(oldImagePath);
    }

    return saved;
  }

  async deleteArticle(id: number): Promise<void> {
    const article = await this.articleRepository.findOneBy({ id } as any);

    if (!article) throw new BadRequestException('Article not found');
    if (article.image) {
      this.uploadImageService.deleteFile(article.image);
    }

    await this.articleRepository.delete(id);
  }
}
