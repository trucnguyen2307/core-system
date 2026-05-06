import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { Public } from 'src/common/decorators/public.decorator';
import { Article } from 'src/modules/admin/articles/entities/article.entity';
import { ClientArticlesService } from './article.service';

@Controller('client/articles')
export class ClientArticlesController {
  constructor(private readonly clientArticlesService: ClientArticlesService) {}

  @Public()
  @Get()
  async findAll(@Query() query: any) {
    const { page = 1, limit = 10, search, orderBy, ...filters } = query;
    const parsedOrderBy = orderBy ? JSON.parse(orderBy) : undefined;

    return this.clientArticlesService.paginate(
      {},
      page,
      limit,
      search,
      ['name', 'type'],
      filters,
      parsedOrderBy,
    );
  }

  @Public()
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<Article | null> {
    return this.clientArticlesService.findOne({ where: { id } });
  }
}
