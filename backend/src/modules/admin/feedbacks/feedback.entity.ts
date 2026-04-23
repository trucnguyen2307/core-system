import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToOne,
  JoinColumn,
  ManyToOne,
} from 'typeorm';
import { OrderItem } from '../order-item/order-items.entity';
import { Product } from '../products/entities/product.entity';
import { User } from '../users/user.entity';
import { BaseEntity } from 'src/common/base/base.entity';

@Entity('feedbacks')
export class Feedback extends BaseEntity {
  @Column({ type: 'int' })
  rating: number;

  @Column({ type: 'text', nullable: true })
  comment: string;

  @Column({ type: 'json', nullable: true })
  images: string[];

  @OneToOne(() => OrderItem, (orderItem) => orderItem.feedbacks)
  @JoinColumn({ name: 'order_item_id' })
  orderItem: OrderItem;

  @Column()
  order_item_id: number;

  @ManyToOne(() => Product, (product) => product.feedbacks)
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column()
  product_id: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column()
  user_id: number;
}
