import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Public } from 'src/common/decorators/public.decorator';
import { JwtUserAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-client.guard';
import { Feedback } from 'src/modules/admin/feedbacks/feedback.entity';
import { ClientFeedbackService } from './feedback.service';

@Controller('client/feedbacks')
export class ClientFeedbackController {
  constructor(private readonly feedbackService: ClientFeedbackService) {}

  @Public()
  @Get()
  async findAll(@Query() query: any) {
    const { page = 1, limit = 10, search, orderBy, ...filters } = query;
    const parsedOrderBy = orderBy ? JSON.parse(orderBy) : undefined;

    return this.feedbackService.paginate(
      { relations: ['user', 'product', 'staff'] },
      page,
      limit,
      search,
      ['comment'],
      filters,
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
  async create(@Req() req, @Body() dto: any) {
    return this.feedbackService.createForUser(req.user.id, dto);
  }
}
