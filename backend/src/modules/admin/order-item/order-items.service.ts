import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderItem } from './order-items.entity';
import { BaseService } from 'src/common/base/base.service';
import { OrderItemStatus } from 'src/common/enums/oder-item-status.enum';

@Injectable()
export class OrderItemsService extends BaseService<OrderItem> {
  constructor(
    @InjectRepository(OrderItem)
    protected readonly repository: Repository<OrderItem>,
  ) {
    super(repository);
  }

  /**
   * Update the status of an order item.
   * - Validates order item existence
   * - Updates status and returns summary data
   */
  async updateStatus(id: number, status: OrderItemStatus) {
    const orderItem = await this.repository.findOne({
      where: { id: id as any },
    });

    if (!orderItem) {
      throw new NotFoundException(`Order item not found with ID: ${id}`);
    }

    orderItem.status = status;
    const updatedOrderItem = await this.repository.save(orderItem);

    return {
      message: 'Order item status updated successfully',
      data: {
        id: updatedOrderItem.id,
        order_id: updatedOrderItem.order_id,
        product_id: updatedOrderItem.product_id,
        status: updatedOrderItem.status,
        updatedAt: updatedOrderItem.updatedAt,
      },
    };
  }
}
