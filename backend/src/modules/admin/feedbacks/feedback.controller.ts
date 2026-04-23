import { Controller, SetMetadata, UseGuards } from '@nestjs/common';
import { CreateFeedbackDto } from './dto/CreateFeedbackDto';
import { UpdateFeedbackDto } from './dto/UpdateFeedbackDto';
import { Feedback } from './feedback.entity';
import { BaseController } from 'src/common/base/base.controller';
import { FeedbackService } from './feedback.service';
import { ApiTags } from '@nestjs/swagger';
import { JwtAdminAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-admin.guard';
import { PermissionGuard } from 'src/common/guard/admin/permission.guard';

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
}
