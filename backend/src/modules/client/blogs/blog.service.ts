import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseService } from 'src/common/base/base.service';
import { Blog } from 'src/modules/admin/blogs/entities/blog.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ClientBlogsService extends BaseService<Blog, number> {
  constructor(
    @InjectRepository(Blog)
    protected readonly blogRepository: Repository<Blog>,
  ) {
    super(blogRepository);
  }
}
