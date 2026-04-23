import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { BaseService } from 'src/common/base/base.service';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Feedback } from './feedback.entity';
import { Repository } from 'typeorm';

@Injectable()
export class FeedbackService extends BaseService<Feedback, number> {
  constructor(
    @InjectRepository(Feedback)
    private readonly feedbackRepository: Repository<Feedback>,

    @Inject(REQUEST) private readonly request: any,
  ) {
    super(feedbackRepository);
  }
}
