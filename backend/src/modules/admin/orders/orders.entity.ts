import { OrderStatus } from 'src/common/enums/order-status.enum';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { OrderItem } from '../order-item/order-items.entity';
import { User } from '../users/user.entity';
import { Delivery } from '../deliveries/deliveries.entity';
import { OrderRefund } from '../order-refunds/order-refund.entity';
import { DeliveryMethod } from '../delivery-methods/delivery-method.entity';
import { PaymentMethod } from '../payment-methods/payment-methods.entity';
import { Payment } from '../payment/payment.entity';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'int', default: 1 })
  sort: number;

  @Column({ name: 'order_code', type: 'char', length: 16, unique: true })
  order_code: string;

  @Column({ name: 'user_id', type: 'uuid', nullable: true })
  user_id: string;

  @ManyToOne(() => User, (user) => user.orders, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ nullable: true })
  receiver_name: string;

  @Column({ nullable: true })
  receiver_phone: string;

  @Column({ type: 'varchar', length: 255 })
  shipping_address: string;

  @Column({ name: 'delivery_method_id', type: 'int' })
  delivery_method_id: number;

  @ManyToOne(() => DeliveryMethod)
  @JoinColumn({ name: 'delivery_method_id' })
  delivery_method: DeliveryMethod;

  @Column({
    name: 'delivery_price',
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0,
  })
  delivery_price: number;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
  })
  total_amount: number;

  @Column({ name: 'payment_method_id', type: 'int' })
  payment_method_id: number;

  @ManyToOne(() => PaymentMethod)
  @JoinColumn({ name: 'payment_method_id' })
  payment_method: PaymentMethod;

  @Column({
    type: 'enum',
    enum: OrderStatus,
    default: OrderStatus.PENDING,
  })
  status: OrderStatus;

  @OneToMany(() => Delivery, (delivery) => delivery.order)
  deliveries: Delivery[];

  @OneToMany(() => OrderItem, (orderItem) => orderItem.order, {
    cascade: true,
  })
  order_items: OrderItem[];

  @OneToMany(() => OrderRefund, (refund) => refund.order)
  refunds: OrderRefund[];

  @OneToMany(() => Payment, (payment) => payment.order)
  payments: Payment[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
