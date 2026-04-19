import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Order } from '../orders/orders.entity';
import { Staff } from '../staffs/staffs.entity';
import { DeliveryStatus } from 'src/common/enums/delivery-status';
import { DeliveryMethod } from '../delivery-methods/delivery-method.entity';
import { BaseEntity } from 'src/common/base/base.entity';

@Entity('deliveries')
export class Delivery extends BaseEntity {
  @Column({ name: 'order_id', type: 'uuid' })
  order_id: string;

  @ManyToOne(() => Order, (order) => order.deliveries, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @Column({ name: 'delivery_method_id', type: 'int' })
  delivery_method_id: number;

  @ManyToOne(
    () => DeliveryMethod,
    (deliveryMethod) => deliveryMethod.deliveries,
  )
  @JoinColumn({ name: 'delivery_method_id' })
  delivery_method: DeliveryMethod;

  @Column({ name: 'staff_id', type: 'uuid', nullable: true })
  staff_id: string;

  @ManyToOne(() => Staff, (staff) => staff.deliveries, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'staff_id' })
  staff: Staff;

  @Column({ name: 'staff_code', type: 'varchar', length: 20, nullable: true })
  staff_code: string;

  @Column({
    type: 'enum',
    enum: DeliveryStatus,
    default: DeliveryStatus.PENDING,
  })
  status: DeliveryStatus;

  @Column({
    name: 'shipping_address',
    type: 'varchar',
    length: 255,
  })
  shipping_address: string;

  @Column({ name: 'assigned_at', type: 'timestamp', nullable: true })
  assignedAt: Date;

  @Column({ name: 'picked_at', type: 'timestamp', nullable: true })
  pickedAt: Date;

  @Column({ name: 'shipped_at', type: 'timestamp', nullable: true })
  shippedAt: Date;

  @Column({ name: 'delivered_at', type: 'timestamp', nullable: true })
  deliveredAt: Date;

  @Column({ name: 'failed_at', type: 'timestamp', nullable: true })
  failedAt: Date;

  @Column({ name: 'cancelled_at', type: 'timestamp', nullable: true })
  cancelledAt: Date;

  @Column({ name: 'fail_reason', type: 'varchar', length: 255, nullable: true })
  fail_reason: string;

  @Column({ name: 'retry_count', type: 'int', default: 0 })
  retry_count: number;

  @Column({ type: 'text', nullable: true })
  note: string;
}
