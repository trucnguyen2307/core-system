import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from 'src/common/base/base.service';
import { OrderRefund } from './order-refund.entity';
import { OrderRefundStatus } from 'src/common/enums/order-refund-status.enum';
@Injectable()
export class OrderRefundService extends BaseService<OrderRefund> {
  constructor(
    @InjectRepository(OrderRefund)
    protected readonly repository: Repository<OrderRefund>,
  ) {
    super(repository);
  }

  /**
   * Update the status of a refund request.
   * - Validates refund existence
   * - Updates refund status
   * - Returns updated refund summary
   */
  async updateStatus(id: number, status: OrderRefundStatus) {
    const refund = await this.repository.findOne({
      where: { id: id as any },
    });

    if (!refund) {
      throw new NotFoundException(`Refund not found with ID: ${id}`);
    }

    refund.status = status;
    const updatedRefund = await this.repository.save(refund);

    return {
      message: 'Refund status updated successfully',
      data: {
        id: updatedRefund.id,
        order_item_id: updatedRefund.order_item_id,
        status: updatedRefund.status,
        updatedAt: updatedRefund.updatedAt,
      },
    };
  }
}
