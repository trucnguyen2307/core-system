import {
  Body,
  Controller,
  Delete,
  Param,
  Post,
  Put,
  SetMetadata,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBody, ApiParam, ApiTags } from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { JwtAdminAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-admin.guard';
import { PermissionGuard } from 'src/common/guard/admin/permission.guard';
import { Permissions } from 'src/common/decorators/permission.decorator';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { JwtAdmin } from '../auth/strategies/jwt.strategy';
import { FileInterceptor } from '@nestjs/platform-express';
import { Blog } from './entities/blog.entity';
import { CreateBlogDto } from './dto/CreateBlogDto';
import { UpdateBlogDto } from './dto/UpdateBlogDto';
import { BlogsService } from './blog.service';

@ApiTags('Admin - Blogs')
@UseGuards(JwtAdminAuthGuard, PermissionGuard)
@SetMetadata('entity', 'BLOG')
@Controller('admin/blogs')
export class BlogsController extends BaseController<
  Blog,
  CreateBlogDto,
  UpdateBlogDto,
  number
> {
  constructor(private readonly blogsService: BlogsService) {
    super(blogsService, 'Blog');
  }

  protected override getSearchFields(): (keyof Blog)[] {
    return ['title', 'description'];
  }

  protected override getFindAllOptions() {
    return { relations: ['staff'] };
  }

  protected override getFindOneOptions(id: number) {
    return { where: { id } as any, relations: ['staff'] };
  }

  @Post()
  @Permissions('CREATE')
  @UseInterceptors(FileInterceptor('image_url'))
  @ApiBody({ type: CreateBlogDto })
  async create(
    @Body() dto: CreateBlogDto,
    @CurrentUser() staff?: JwtAdmin,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (file) {
      dto.image_url = file as any;
    }
    if (staff?.id) {
      dto.staff_id = staff.id;
    }
    return await this.blogsService.createBlog(dto, 'blogs');
  }

  @Put(':id')
  @Permissions('UPDATE')
  @UseInterceptors(FileInterceptor('image_url'))
  @ApiBody({ type: UpdateBlogDto })
  async update(
    @Param('id') id: number,
    @Body() dto: UpdateBlogDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (file) {
      dto.image_url = file as any;
    }
    return await this.blogsService.updateBlog(id, dto, 'blogs');
  }

  @Delete(':id')
  @ApiParam({ name: 'id' })
  @Permissions('DELETE')
  async delete(@Param('id') id: number) {
    return await this.blogsService.deleteBlog(id);
  }
}
