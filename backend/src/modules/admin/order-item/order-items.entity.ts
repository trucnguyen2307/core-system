import { BaseEntity } from 'src/common/base/base.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { Order } from '../orders/orders.entity';
import { Product } from '../products/entities/product.entity';
import { OrderItemStatus } from 'src/common/enums/oder-item-status.enum';
import { OrderRefund } from '../order-refunds/order-refund.entity';
import { Feedback } from '../feedbacks/feedback.entity';

@Entity('order_items')
export class OrderItem extends BaseEntity {
  @Column({ name: 'order_id', type: 'uuid' })
  order_id: string;

  @Column({ name: 'product_id', type: 'int', nullable: true })
  product_id: number;

  @Column({ type: 'int', default: 1 })
  sort: number;

  @Column({ type: 'int', default: 1 })
  quantity: number;

  @Column({ name: 'refunded_quantity', type: 'int', default: 0 })
  refunded_quantity: number;

  @Column({
    name: 'price',
    type: 'decimal',
    precision: 12,
    scale: 2,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => parseFloat(value),
    },
  })
  price: number;

  @Column({
    type: 'enum',
    enum: OrderItemStatus,
    default: OrderItemStatus.PENDING,
  })
  status: OrderItemStatus;

  @ManyToOne(() => Product, (product) => product.order_items, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @ManyToOne(() => Order, (order) => order.order_items, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @OneToMany(() => OrderRefund, (refund) => refund.orderItem)
  refunds: OrderRefund[];

  @OneToOne(() => Feedback, (feedback) => feedback.orderItem)
  feedbacks: Feedback;
}
