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
import { BaseEntity } from 'src/common/base/base.entity';
import { OrderStatus } from 'src/common/enums/order-status.enum';
import { DeliveryType } from 'src/common/enums/delivery-type.enum';
import { Exclude } from 'class-transformer';
import { OrderItem } from '../order-item/order-items.entity';
import { Product } from '../products/entities/product.entity';

@Entity('orders')
export class Order {
  // @Exclude()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'char', length: 16, unique: true })
  order_code: string;

  @Column({ type: 'char', length: 36, nullable: true })
  staff_id: string;

  @Column({ type: 'char', length: 36 })
  user_id: string;

  @Column({
    type: 'geometry',
    spatialFeatureType: 'LineString',
    nullable: true,
  })
  shipping_address: string;

  // status: enum
  @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.PENDING })
  status: OrderStatus;

  // delivery_type: enum
  @Column({ type: 'enum', enum: DeliveryType })
  delivery_type: DeliveryType;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  total_amount: number;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;

  @OneToMany(() => OrderItem, (orderItem) => orderItem.order_id, {
    cascade: true,
  })
  order_items: OrderItem[];
}
