import { DeliveryType } from 'src/common/enums/delivery-type.enum';
import { OrderStatus } from 'src/common/enums/order-status.enum';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { OrderItem } from '../order-item/order-items.entity';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'int', default: 1 })
  sort: number;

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

  @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.PENDING })
  status: OrderStatus;

  @Column({ type: 'enum', enum: DeliveryType })
  delivery_type: DeliveryType;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  total_amount: number;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;

  // LƯU Ý: Đảm bảo trong file order-items.entity.ts, bạn có biến quan hệ tên là 'order'
  @OneToMany(() => OrderItem, (orderItem) => orderItem.order, {
    cascade: true,
  })
  order_items: OrderItem[];
}
