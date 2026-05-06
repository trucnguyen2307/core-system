import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseService } from 'src/common/base/base.service';
import { DeepPartial, Repository } from 'typeorm';
import { UploadImageService } from 'src/modules/upload-image/upload-image.service';
import { Blog } from './entities/blog.entity';

@Injectable()
export class BlogsService extends BaseService<Blog, number> {
  constructor(
    @InjectRepository(Blog)
    protected readonly blogRepository: Repository<Blog>,
    private readonly uploadImageService: UploadImageService,
  ) {
    super(blogRepository);
  }

  async createBlog(dto: any, folder: string): Promise<Blog> {
    let imagePath = dto.image_url;

    if (dto.image_url && typeof dto.image_url === 'object' && 'buffer' in dto.image_url) {
      imagePath = await this.uploadImageService.upload(dto.image_url, folder);
    }

    const entity: DeepPartial<Blog> = {
      ...dto,
      image_url: imagePath,
    };

    return this.blogRepository.save(this.blogRepository.create(entity));
  }

  async updateBlog(id: number, dto: any, folder: string): Promise<Blog> {
    const existing = await this.blogRepository.findOneBy({ id } as any);
    if (!existing) throw new BadRequestException('Blog not found');

    let imagePath = existing.image_url;
    const oldImagePath = existing.image_url;

    if (dto.image_url && typeof dto.image_url === 'object' && 'buffer' in dto.image_url) {
      imagePath = await this.uploadImageService.upload(dto.image_url, folder);
    } else if (dto.image_url !== undefined) {
      imagePath = dto.image_url;
    }

    const saved = await this.blogRepository.save({
      ...existing,
      ...dto,
      image_url: imagePath,
    });

    if (
      dto.image_url &&
      typeof dto.image_url === 'object' &&
      oldImagePath &&
      oldImagePath !== imagePath
    ) {
      this.uploadImageService.deleteFile(oldImagePath);
    }

    return saved;
  }

  async deleteBlog(id: number): Promise<void> {
    const blog = await this.blogRepository.findOneBy({ id } as any);

    if (!blog) throw new BadRequestException('Blog not found');
    if (blog.image_url) {
      this.uploadImageService.deleteFile(blog.image_url);
    }

    await this.blogRepository.delete(id);
  }
}
