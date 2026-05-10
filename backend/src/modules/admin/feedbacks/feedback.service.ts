import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BaseService } from 'src/common/base/base.service';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Feedback } from './feedback.entity';
import { Repository } from 'typeorm';
import { ReplyFeedbackDto } from './dto/ReplyFeedbackDto';

@Injectable()
export class FeedbackService extends BaseService<Feedback, number> {
  constructor(
    @InjectRepository(Feedback)
    private readonly feedbackRepository: Repository<Feedback>,

    @Inject(REQUEST) private readonly request: any,
  ) {
    super(feedbackRepository);
  }

  protected override applyFilters(filters: Record<string, any>) {
    const normalizedFilters = { ...filters };

    if (
      normalizedFilters.status !== undefined &&
      normalizedFilters.status !== ''
    ) {
      normalizedFilters.status = ['true', '1', true, 1].includes(
        normalizedFilters.status,
      );
    }

    return super.applyFilters(normalizedFilters);
  }

  async replyToFeedback(
    feedbackId: number,
    staffId: string,
    dto: ReplyFeedbackDto,
  ) {
    const customerFeedback = await this.feedbackRepository.findOne({
      where: { id: feedbackId },
      relations: ['product', 'user', 'orderItem'],
    });

    if (!customerFeedback) {
      throw new NotFoundException('Feedback not found');
    }

    if (customerFeedback.staff_id) {
      throw new BadRequestException(
        'Staff responses cannot be replied to here',
      );
    }

    const reply = this.feedbackRepository.create({
      rating: null,
      comment: dto.comment,
      images: dto.images,
      order_item_id: customerFeedback.order_item_id,
      product_id: customerFeedback.product_id,
      user_id: customerFeedback.user_id,
      staff_id: staffId,
      status: true,
    });

    return this.feedbackRepository.save(reply);
  }
}
