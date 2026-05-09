import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Feedback } from 'src/modules/admin/feedbacks/feedback.entity';
import { OrderItem } from 'src/modules/admin/order-item/order-items.entity';
import { UploadImageService } from 'src/modules/upload-image/upload-image.service';
import { ClientFeedbackController } from './feedback.controller';
import { ClientFeedbackService } from './feedback.service';

@Module({
  imports: [TypeOrmModule.forFeature([Feedback, OrderItem])],
  controllers: [ClientFeedbackController],
  providers: [ClientFeedbackService, UploadImageService],
})
export class ClientFeedbackModule {}
