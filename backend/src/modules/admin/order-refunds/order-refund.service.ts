import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { BaseService } from 'src/common/base/base.service';
import { OrderRefund } from './order-refund.entity';
import { OrderRefundStatus } from 'src/common/enums/order-refund-status.enum';
import { OrderItemStatus } from 'src/common/enums/oder-item-status.enum';
import { OrderItem } from '../order-item/order-items.entity';
import { Product } from '../products/entities/product.entity';

@Injectable()
export class OrderRefundService extends BaseService<OrderRefund> {
  constructor(
    @InjectRepository(OrderRefund)
    protected readonly repository: Repository<OrderRefund>,
    private dataSource: DataSource,
  ) {
    super(repository);
  }

  async updateStatus(
    id: number,
    status: OrderRefundStatus,
    staffInfo: { id: string; code: string; note?: string },
  ) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const refund = await queryRunner.manager.findOne(OrderRefund, {
        where: { id: id as any },
        relations: ['orderItem', 'orderItem.product'],
      });

      if (!refund)
        throw new NotFoundException(`Refund not found with ID: ${id}`);
      if (!refund.orderItem)
        throw new BadRequestException('Order item not found for this refund');

      refund.status = status;
      refund.staff_id = staffInfo.id;
      refund.staff_code = staffInfo.code;
      refund.staff_note = staffInfo.note || refund.staff_note;
      refund.processed_at = new Date();
      await queryRunner.manager.save(refund);

      const orderItem = refund.orderItem;
      const product = orderItem.product;

      if (status === OrderRefundStatus.COMPLETED) {
        orderItem.status = OrderItemStatus.REFUNDED;
        orderItem.refunded_quantity = refund.quantity;

        if (product) {
          product.stock += refund.quantity;
          await queryRunner.manager.save(product);
        }
      } else if (status === OrderRefundStatus.REJECTED) {
        orderItem.status = OrderItemStatus.DELIVERED;
      } else if (
        status === OrderRefundStatus.PROCESSING ||
        status === OrderRefundStatus.APPROVED
      ) {
        orderItem.status = OrderItemStatus.PROCESSING;
      }

      await queryRunner.manager.save(orderItem);

      await queryRunner.commitTransaction();

      return {
        message: 'Refund process updated successfully',
        data: {
          refundStatus: refund.status,
          itemStatus: orderItem.status,
          processedBy: refund.staff_code,
          processedAt: refund.processed_at,
        },
      };
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }
}
