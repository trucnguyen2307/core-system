import { BaseEntity } from 'src/common/base/base.entity';
import { getBackendUrl } from 'src/common/helpers/base-url.helper';
import { AfterLoad, Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { OrderItem } from '../order-item/order-items.entity';
import { Order } from '../orders/orders.entity';
import { Staff } from '../staffs/staffs.entity';
import { OrderRefundStatus } from 'src/common/enums/order-refund-status.enum';
import { User } from '../users/user.entity';
import { OrderRefundType } from 'src/common/enums/order-refund-type.enum';

@Entity('order_refunds')
export class OrderRefund extends BaseEntity {
  @Column({ name: 'order_id', type: 'uuid' })
  order_id: string;

  @ManyToOne(() => Order, (order) => order.refunds, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @Column({ name: 'order_item_id', type: 'int' })
  order_item_id: number;

  @ManyToOne(() => OrderItem, (orderItem) => orderItem.refunds, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'order_item_id' })
  orderItem: OrderItem;

  @Column({ name: 'user_id', type: 'uuid' })
  user_id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'int' })
  quantity: number;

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

  @Column({ type: 'text' })
  reason: string;

  @Column({
    name: 'evidence_image',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  evidence_image: string;


  @AfterLoad()
  updateImageUrl() {
    const baseUrl = getBackendUrl();
    if (!this.evidence_image) {
      this.evidence_image = `${baseUrl}/assets/images/noimage.png`;
      return;
    }
    if (!this.evidence_image.startsWith('http')) {
      this.evidence_image = `${baseUrl}/${this.evidence_image}`;
    }
  }


  @Column({
    type: 'enum',
    enum: OrderRefundStatus,
    default: OrderRefundStatus.PENDING,
  })
  status: OrderRefundStatus;

  @Column({ name: 'staff_id', type: 'uuid', nullable: true })
  staff_id: string;

  @ManyToOne(() => Staff, { nullable: true })
  @JoinColumn({ name: 'staff_id' })
  staff: Staff;

  @Column({ name: 'staff_code', type: 'varchar', length: 20, nullable: true })
  staff_code: string;

  @Column({ type: 'timestamp', nullable: true })
  processed_at: Date;

  @Column({ type: 'text', nullable: true })
  staff_note: string;

  @Column({
    type: 'enum',
    enum: OrderRefundType,
  })
  type: OrderRefundType;
}
