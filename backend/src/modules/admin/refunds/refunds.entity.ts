import { Column, Entity } from 'typeorm';
import { BaseEntity } from 'src/common/base/base.entity';
import { RefundMethod } from 'src/common/enums/refund-method.enum';
import { RefundStatus } from 'src/common/enums/refund-status.enum';

@Entity('refunds')
export class Refund extends BaseEntity {
  @Column({ name: 'payment_id', type: 'int' })
  payment_id: number;

  @Column({ name: 'staff_id', type: 'char', length: 36, nullable: true })
  staff_id: string;

  @Column({ name: 'order_return_id', type: 'int', nullable: true })
  order_return_id: number;

  @Column({
    name: 'amount',
    type: 'decimal',
    scale: 3,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => parseFloat(value),
    },
  })
  amount: number;

  @Column({
    name: 'refund_method',
    type: 'enum',
    enum: RefundMethod,
    default: RefundMethod.CASH,
  })
  method: RefundMethod;

  @Column({
    name: 'refund_status',
    type: 'enum',
    enum: RefundStatus,
    default: RefundStatus.PENDING,
  })
  status: RefundStatus;
  @Column({
    name: 'transaction_code',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  transaction_code: string;

  @Column({ name: 'reason', type: 'text', nullable: true })
  reason: string;
}
