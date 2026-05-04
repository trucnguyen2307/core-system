import { BadRequestException, Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { Public } from 'src/common/decorators/public.decorator';
import { Blog } from 'src/modules/admin/blogs/entities/blog.entity';
import { ClientBlogsService } from './blog.service';

@Controller('client/blogs')
export class ClientBlogsController {
  constructor(private readonly clientBlogsService: ClientBlogsService) {}

  @Public()
  @Get()
  async findAll(@Query() query: any) {
    const { page = 1, limit = 10, search, orderBy, ...filters } = query;

    let parsedOrderBy;
    try {
      parsedOrderBy = orderBy ? JSON.parse(orderBy) : undefined;
    } catch (e) {
      throw new BadRequestException('orderBy must be valid JSON array');
    }

    return this.clientBlogsService.paginate(
      { relations: ['staff'] },
      page,
      limit,
      search,
      ['title', 'description'],
      filters,
      parsedOrderBy,
    );
  }

  @Public()
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<Blog | null> {
    return this.clientBlogsService.findOne({
      where: { id },
      relations: ['staff'],
    });
  }
}
