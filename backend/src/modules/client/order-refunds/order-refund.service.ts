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

  /**
   * Main function to handle refund creation with transaction
   */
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

      return await this.createRefundRecord(
        manager.getRepository(OrderRefund),
        dto,
        userId,
        refundAmount,
      );
    });
  }

  /**
   * Validate order existence and ownership
   */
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

    return order;
  }

  /**
   * Validate refund request is within allowed time window (7 days)
   */
  private validateRefundPeriod(order: Order): void {
    const diffDays =
      (Date.now() - order.createdAt.getTime()) / (1000 * 60 * 60 * 24);

    if (diffDays > 7) {
      throw new BadRequestException('Refund period expired (7 days)');
    }
  }

  /**
   * Validate order item with pessimistic lock to prevent race conditions
   */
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

  /**
   * Prevent duplicate refund requests for same item
   */
  private async validateDuplicateRefund(
    repo: Repository<OrderRefund>,
    orderItemId: number,
  ): Promise<void> {
    const existing = await repo.findOne({
      where: {
        order_item_id: orderItemId,
        status: In([OrderRefundStatus.PENDING, OrderRefundStatus.APPROVED]),
      },
    });

    if (existing) {
      throw new BadRequestException(
        'Refund request already exists for this item',
      );
    }
  }

  /**
   * Validate refund quantity against remaining quantity
   */
  private validateQuantity(orderItem: OrderItem, requestQty: number): void {
    const remaining = orderItem.quantity - orderItem.refunded_quantity;

    if (requestQty > remaining) {
      throw new BadRequestException(
        `Only ${remaining} item(s) can be refunded`,
      );
    }
  }

  /**
   * Calculate refund amount based on price and quantity
   */
  private calculateRefundAmount(price: number, quantity: number): number {
    return price * quantity;
  }

  /**
   * Create and persist refund record
   */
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
    });

    return await repo.save(refund);
  }
}
