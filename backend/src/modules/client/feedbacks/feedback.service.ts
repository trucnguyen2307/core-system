import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseService } from 'src/common/base/base.service';
import { OrderStatus } from 'src/common/enums/order-status.enum';
import { OrderItemStatus } from 'src/common/enums/oder-item-status.enum';
import { Feedback } from 'src/modules/admin/feedbacks/feedback.entity';
import { OrderItem } from 'src/modules/admin/order-item/order-items.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ClientFeedbackService extends BaseService<Feedback, number> {
  constructor(
    @InjectRepository(Feedback)
    protected readonly feedbackRepository: Repository<Feedback>,

    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
  ) {
    super(feedbackRepository);
  }

  async createForUser(
    userId: string,
    dto: {
      product_id: number;
      order_item_id?: number;
      rating: number;
      comment?: string;
      images?: string[];
    },
  ): Promise<Feedback> {
    if (!dto) {
      throw new BadRequestException('Feedback payload is required');
    }

    const productId = Number(dto.product_id);
    const orderItemId = dto.order_item_id ? Number(dto.order_item_id) : null;
    const rating = Number(dto.rating);

    if (!Number.isInteger(productId)) {
      throw new BadRequestException('Product is required');
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new BadRequestException('Rating must be between 1 and 5');
    }

    const query = this.orderItemRepository
      .createQueryBuilder('orderItem')
      .innerJoin('orderItem.order', 'customerOrder')
      .leftJoin(
        'orderItem.feedbacks',
        'feedback',
        'feedback.staff_id IS NULL',
      )
      .where('customerOrder.user_id = :userId', { userId })
      .andWhere('orderItem.product_id = :productId', { productId })
      .andWhere('customerOrder.status IN (:...reviewableOrderStatuses)', {
        reviewableOrderStatuses: [
          OrderStatus.DELIVERED,
          OrderStatus.COMPLETED,
        ],
      })
      .andWhere('orderItem.status IN (:...reviewableItemStatuses)', {
        reviewableItemStatuses: [
          OrderItemStatus.DELIVERED,
          OrderItemStatus.COMPLETE,
        ],
      })
      .andWhere('feedback.id IS NULL');

    if (orderItemId) {
      if (!Number.isInteger(orderItemId)) {
        throw new BadRequestException('Order item is invalid');
      }
      query.andWhere('orderItem.id = :orderItemId', { orderItemId });
    } else {
      query.orderBy('customerOrder.createdAt', 'DESC');
    }

    const orderItem = await query.getOne();

    if (!orderItem) {
      throw new BadRequestException(
        'You can only review this product after it has been delivered',
      );
    }

    const feedback = this.feedbackRepository.create({
      product_id: productId,
      order_item_id: orderItem.id,
      user_id: userId as any,
      rating,
      comment: dto.comment,
      images: dto.images || [],
      status: false,
    });

    return this.feedbackRepository.save(feedback);
  }
}
