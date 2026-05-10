import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { Public } from 'src/common/decorators/public.decorator';
import { JwtUserAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-client.guard';
import { Feedback } from 'src/modules/admin/feedbacks/feedback.entity';
import { UploadImageService } from 'src/modules/upload-image/upload-image.service';
import { ClientFeedbackService } from './feedback.service';

@Controller('client/feedbacks')
export class ClientFeedbackController {
  constructor(
    private readonly feedbackService: ClientFeedbackService,
    private readonly uploadImageService: UploadImageService,
  ) {}

  @Public()
  @Get()
  async findAll(@Query() query: any) {
    const { page = 1, limit = 10, search, orderBy, ...filters } = query;
    const parsedOrderBy = orderBy ? JSON.parse(orderBy) : undefined;
    const finalFilters = { ...filters, status: true };

    return this.feedbackService.paginate(
      { relations: ['user', 'product', 'staff'] },
      page,
      limit,
      search,
      ['comment'],
      finalFilters,
      parsedOrderBy,
    );
  }

  @Public()
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<Feedback | null> {
    return this.feedbackService.findOne({
      where: { id },
      relations: ['user', 'product', 'staff'],
    });
  }

  @UseGuards(JwtUserAuthGuard)
  @Post()
  @UseInterceptors(FilesInterceptor('images', 5, { storage: memoryStorage() }))
  async create(
    @Req() req,
    @Body() dto: any,
    @UploadedFiles() files?: Express.Multer.File[],
  ) {
    const payload = dto ?? req.body ?? {};

    if (files?.length) {
      payload.images = await Promise.all(
        files.map((file) => this.uploadImageService.upload(file, 'feedbacks')),
      );
    }

    return this.feedbackService.createForUser(req.user.id, payload);
  }
}
