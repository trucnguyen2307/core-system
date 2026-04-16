import { DeliveryType } from 'src/common/enums/delivery-type.enum';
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
import { Staff } from '../staffs/staffs.entity';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'int', default: 1 })
  sort: number;

  @Column({ name: 'order_code', type: 'char', length: 16, unique: true })
  order_code: string;

  @Column({ name: 'staff_id', type: 'char', length: 36, nullable: true })
  staff_id: string;

  @ManyToOne(() => Staff, (staff) => staff.orders, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'staff_id' })
  staff: Staff;

  @Column({ name: 'staff_code', type: 'varchar', length: 20, nullable: true })
  staff_code: string;

  @Column({ name: 'user_id', type: 'char', length: 36, nullable: true })
  user_id: string;

  @ManyToOne(() => User, (user) => user.orders, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({
    name: 'shipping_address',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  shipping_address: string;

  @Column({
    type: 'enum',
    enum: OrderStatus,
    default: OrderStatus.PENDING,
  })
  status: OrderStatus;

  @Column({
    type: 'enum',
    enum: DeliveryType,
  })
  delivery_type: DeliveryType;

  @Column({
    name: 'total_amount',
    type: 'decimal',
    precision: 12,
    scale: 2,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => parseFloat(value),
    },
  })
  total_amount: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @OneToMany(() => OrderItem, (orderItem) => orderItem.order, {
    cascade: ['insert', 'update', 'remove'],
  })
  order_items: OrderItem[];
}
