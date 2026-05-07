import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from 'src/common/base/base.entity';
import { RefundStatus } from 'src/common/enums/refund-status.enum';
import { OrderRefund } from '../order-refunds/order-refund.entity';
import { Staff } from '../staffs/staffs.entity';
import { Payment } from '../payment/payment.entity';

@Entity('payment_refunds')
export class PaymentRefund extends BaseEntity {
  @Column({ name: 'payment_id', type: 'uuid', nullable: true })
  payment_id: string;

  @ManyToOne(() => Payment, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'payment_id' })
  payment: Payment;

  @Column({ name: 'order_refund_id', type: 'int', nullable: true })
  order_refund_id: number;

  @ManyToOne(() => OrderRefund, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'order_refund_id' })
  orderRefund: OrderRefund;

  @Column({ name: 'staff_id', type: 'uuid', nullable: true })
  staff_id: string;

  @ManyToOne(() => Staff, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'staff_id' })
  staff: Staff;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => parseFloat(value),
    },
  })
  amount: number;

  @Column({
    type: 'enum',
    enum: RefundStatus,
    default: RefundStatus.PENDING,
  })
  status: RefundStatus;

  @Column({ type: 'varchar', length: 255, nullable: true })
  transaction_code: string;

  @Column({ type: 'timestamp', nullable: true })
  processed_at: Date;

  @Column({ type: 'text', nullable: true })
  failure_reason: string;
}
