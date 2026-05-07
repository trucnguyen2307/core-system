import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, In } from 'typeorm';
import { OrderRefund } from 'src/modules/admin/order-refunds/order-refund.entity';
import { CreateOrderRefundDto } from './dto/CreateOrderRefundDto';
import { Order } from 'src/modules/admin/orders/orders.entity';
import { OrderItem } from 'src/modules/admin/order-item/order-items.entity';
import { OrderRefundStatus } from 'src/common/enums/order-refund-status.enum';

@Injectable()
export class OrderRefundService {
  constructor(
    @InjectRepository(OrderRefund)
    protected readonly repository: Repository<OrderRefund>,
    private readonly dataSource: DataSource,
  ) {}

  async createRefund(
    dto: CreateOrderRefundDto,
    userId: string,
  ): Promise<OrderRefund> {
    return this.dataSource.transaction(async (manager) => {
      const order = await this.validateOrder(
        manager.getRepository(Order),
        dto.order_id,
        userId,
      );

      this.validateRefundPeriod(order);

      const orderItem = await this.validateOrderItem(
        manager.getRepository(OrderItem),
        dto.order_item_id,
        dto.order_id,
      );

      await this.validateDuplicateRefund(
        manager.getRepository(OrderRefund),
        dto.order_item_id,
      );

      this.validateQuantity(orderItem, dto.quantity);

      const refundAmount = this.calculateRefundAmount(
        orderItem.price,
        dto.quantity,
      );

      const refund = await this.createRefundRecord(
        manager.getRepository(OrderRefund),
        dto,
        userId,
        refundAmount,
      );

      orderItem.refunded_quantity += dto.quantity;
      await manager.getRepository(OrderItem).save(orderItem);

      return refund;
    });
  }

  private async validateOrder(
    repo: Repository<Order>,
    orderId: string,
    userId: string,
  ): Promise<Order> {
    const order = await repo.findOne({
      where: { id: orderId },
      lock: { mode: 'pessimistic_write' },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.user_id !== userId) {
      throw new ForbiddenException('You do not own this order');
    }

    if (order.status !== 'DELIVERED') {
      throw new BadRequestException('Only delivered orders can be refunded');
    }

    return order;
  }

  private validateRefundPeriod(order: Order): void {
    const baseDate =
      (order as any).deliveredAt || order.updatedAt || order.createdAt;

    const diffDays = (Date.now() - baseDate.getTime()) / (1000 * 60 * 60 * 24);

    if (diffDays > 7) {
      throw new BadRequestException('Refund period expired (7 days)');
    }
  }

  private async validateOrderItem(
    repo: Repository<OrderItem>,
    orderItemId: number,
    orderId: string,
  ): Promise<OrderItem> {
    const orderItem = await repo.findOne({
      where: { id: orderItemId },
      lock: { mode: 'pessimistic_write' },
    });

    if (!orderItem) {
      throw new NotFoundException('Order item not found');
    }

    if (orderItem.order_id !== orderId) {
      throw new BadRequestException('Order item does not belong to this order');
    }

    return orderItem;
  }

  private async validateDuplicateRefund(
    repo: Repository<OrderRefund>,
    orderItemId: number,
  ): Promise<void> {
    const existing = await repo.findOne({
      where: {
        order_item_id: orderItemId,
        status: In([OrderRefundStatus.PENDING, OrderRefundStatus.APPROVED]),
      },
      lock: { mode: 'pessimistic_write' },
    });

    if (existing) {
      throw new BadRequestException(
        'Refund request already exists for this item',
      );
    }
  }

  private validateQuantity(orderItem: OrderItem, requestQty: number): void {
    if (requestQty <= 0) {
      throw new BadRequestException('Quantity must be greater than 0');
    }

    const remaining = orderItem.quantity - (orderItem.refunded_quantity || 0);

    if (requestQty > remaining) {
      throw new BadRequestException(
        `Only ${remaining} item(s) can be refunded`,
      );
    }
  }

  private calculateRefundAmount(
    price: number | string,
    quantity: number,
  ): number {
    return Number(price) * quantity;
  }

  private async createRefundRecord(
    repo: Repository<OrderRefund>,
    dto: CreateOrderRefundDto,
    userId: string,
    refundAmount: number,
  ): Promise<OrderRefund> {
    const refund = repo.create({
      order_id: dto.order_id,
      order_item_id: dto.order_item_id,
      user_id: userId,
      quantity: dto.quantity,
      refund_amount: refundAmount,
      reason: dto.reason,
      evidence_image: dto.evidence_image,
      status: OrderRefundStatus.PENDING,
      type: dto.type,
    });

    return await repo.save(refund);
  }
}
