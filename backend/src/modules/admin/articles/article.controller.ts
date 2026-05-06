import {
  Body,
  Controller,
  Delete,
  Param,
  Post,
  Put,
  UseGuards,
  SetMetadata,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBody, ApiParam, ApiTags } from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { ArticlesService } from './article.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAdminAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-admin.guard';
import { PermissionGuard } from 'src/common/guard/admin/permission.guard';
import { Permissions } from 'src/common/decorators/permission.decorator';
import { Article } from './entities/article.entity';
import { UpdateArticleDto } from './dto/UpdateArticleDto';
import { CreateArticleDto } from './dto/CreateArticleDto';

@ApiTags('Admin - Articles')
@UseGuards(JwtAdminAuthGuard, PermissionGuard)
@SetMetadata('entity', 'ARTICLE')
@Controller('admin/articles')
export class ArticlesController extends BaseController<
  Article,
  CreateArticleDto,
  UpdateArticleDto,
  number
> {
  constructor(private readonly articlesService: ArticlesService) {
    super(articlesService, 'Article');
  }

  protected override getSearchFields(): (keyof Article)[] {
    return ['name', 'type'];
  }

  @Post()
  @Permissions('CREATE')
  @UseInterceptors(FileInterceptor('image'))
  @ApiBody({ type: CreateArticleDto })
  async create(
    @Body() dto: CreateArticleDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (file) {
      dto.image = file as any;
    }
    return await this.articlesService.createArticle(dto, 'articles');
  }

  @Put(':id')
  @Permissions('UPDATE')
  @UseInterceptors(FileInterceptor('image'))
  @ApiBody({ type: UpdateArticleDto })
  async update(
    @Param('id') id: number,
    @Body() dto: UpdateArticleDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (file) {
      dto.image = file as any;
    }

    return await this.articlesService.updateArticle(id, dto, 'articles');
  }

  @Delete(':id')
  @ApiParam({ name: 'id' })
  @Permissions('DELETE')
  async delete(@Param('id') id: number) {
    return await this.articlesService.deleteArticle(id);
  }
}
