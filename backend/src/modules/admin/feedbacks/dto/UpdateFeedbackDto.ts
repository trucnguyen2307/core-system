import { PartialType } from '@nestjs/swagger';
import { CreateFeedbackDto } from './CreateFeedbackDto';

export class UpdateFeedbackDto extends PartialType(CreateFeedbackDto) {}
