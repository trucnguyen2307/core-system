import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Blog } from 'src/modules/admin/blogs/entities/blog.entity';
import { Staff } from 'src/modules/admin/staffs/staffs.entity';
import { Repository } from 'typeorm';

@Injectable()
export class BlogSeed {
  constructor(
    @InjectRepository(Blog)
    private readonly blogRepository: Repository<Blog>,

    @InjectRepository(Staff)
    private readonly staffRepository: Repository<Staff>,
  ) {}

  async run(): Promise<void> {
    const count = await this.blogRepository.count();
    if (count > 0) {
      console.log('--- BlogSeed: Data already exists, skipping. ---');
      return;
    }

    const author = await this.staffRepository.findOne({
      where: {},
      order: { createdAt: 'ASC' },
    });

    if (!author) {
      console.log('--- BlogSeed: No staff found, skipping. ---');
      return;
    }

    const blogs = this.blogRepository.create([
      {
        title: 'Donec commo is vulputate',
        description:
          'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec faucibus maximus vehicula. tellus vel tristique posuere.',
        image_url: 'images/history-img.jpg',
        staff_id: author.id,
        sort: 1,
      },
      {
        title: 'Sed feugiat tellus vel tristique',
        description:
          'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec faucibus maximus. Sed feugiat, tellus vel tristique posuere.',
        image_url: 'images/about-img.jpg',
        staff_id: author.id,
        sort: 2,
      },
      {
        title: 'Consectetur adipiscing elit',
        description:
          'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec faucibus maximus vehicula. Sed feugiat, tellus vel tristique posuere.',
        image_url: 'images/custom-img.jpg',
        staff_id: author.id,
        sort: 3,
      },
    ]);

    await this.blogRepository.save(blogs);

    console.log('--- BlogSeed: Successfully seeded blogs. ---');
  }
}
