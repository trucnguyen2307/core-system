import { BaseEntity } from 'src/common/base/base.entity';
import { Column, Entity, JoinColumn, OneToOne } from 'typeorm';
import { OrderItem } from '../order-item/order-items.entity';
import { OrderRefundStatus } from 'src/common/enums/order-refund-status.enum';

@Entity('order_refunds')
export class OrderRefund extends BaseEntity {
  @Column({ name: 'order_item_id', type: 'int' })
  order_item_id: number;

  @Column({ name: 'reason', type: 'text' })
  reason: string;

  @Column({
    name: 'refund_amount',
    type: 'decimal',
    precision: 12,
    scale: 2,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => parseFloat(value),
    },
  })
  refund_amount: number;

  @Column({
    type: 'varchar',
    length: 50,
    default: OrderRefundStatus.PENDING,
  })
  status: OrderRefundStatus;

  @Column({
    name: 'evidence_image',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  evidenceImage: Express.Multer.File;

  @OneToOne(() => OrderItem, (orderItem) => orderItem.refund, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'order_item_id' })
  orderItem: OrderItem;
}
