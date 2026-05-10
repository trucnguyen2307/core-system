import { Body, Controller, Param, Post, SetMetadata, UseGuards } from '@nestjs/common';
import { CreateFeedbackDto } from './dto/CreateFeedbackDto';
import { UpdateFeedbackDto } from './dto/UpdateFeedbackDto';
import { ReplyFeedbackDto } from './dto/ReplyFeedbackDto';
import { Feedback } from './feedback.entity';
import { BaseController } from 'src/common/base/base.controller';
import { FeedbackService } from './feedback.service';
import { ApiTags } from '@nestjs/swagger';
import { JwtAdminAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-admin.guard';
import { PermissionGuard } from 'src/common/guard/admin/permission.guard';
import { ILike, type FindManyOptions, type FindOneOptions } from 'typeorm';
import { Permissions } from 'src/common/decorators/permission.decorator';
import { StaffInfo, IStaffInfo } from 'src/common/decorators/staff-info.decorator';

@ApiTags('Admin Feedbacks')
@UseGuards(JwtAdminAuthGuard, PermissionGuard)
@SetMetadata('entity', 'FEEDBACK')
@Controller('admin/feedbacks')
export class FeedbackController extends BaseController<
  Feedback,
  CreateFeedbackDto,
  UpdateFeedbackDto,
  number
> {
  constructor(private readonly feedbackService: FeedbackService) {
    super(feedbackService, 'Feedbacks');
  }

  protected override getFindAllOptions(): FindManyOptions<Feedback> {
    return {
      relations: ['user', 'product', 'staff', 'orderItem'],
    };
  }

  protected override getFindOneOptions(id: number): FindOneOptions<Feedback> {
    return {
      where: { id },
      relations: ['user', 'product', 'staff', 'orderItem'],
    };
  }

  protected override getSearchFields(): (keyof Feedback)[] {
    return ['comment'];
  }

  protected override buildSearchWhere(search: string): any[] | null {
    const keyword = search?.trim();
    if (!keyword) return null;

    const like = ILike(`%${keyword}%`);

    return [
      { comment: like },
      { product: { name: like } },
      { product: { product_code: like } },
      { user: { fullName: like } },
      { user: { email: like } },
      { staff: { name: like } },
      { staff: { email: like } },
      { staff: { staffCode: like } },
    ];
  }

  @Permissions('CREATE')
  @Post(':id/reply')
  async reply(
    @Param('id') id: number,
    @Body() dto: ReplyFeedbackDto,
    @StaffInfo() staffInfo: IStaffInfo,
  ) {
    return this.feedbackService.replyToFeedback(Number(id), staffInfo.staffId, dto);
  }
}
