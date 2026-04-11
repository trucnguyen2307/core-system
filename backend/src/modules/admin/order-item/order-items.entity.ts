import {
  Column,
  Entity,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Order } from '../orders/orders.entity';
import { BaseEntity } from 'src/common/base/base.entity';
import { Product } from '../products/entities/product.entity';

@Entity('order_items')
export class OrderItem extends BaseEntity {
  @Column()
  order_id: string;

  @ManyToOne(() => Order, (order) => order.order_items, {
    onDelete: 'CASCADE', // Nếu xóa Order, toàn bộ OrderItem bên trong sẽ tự động bốc hơi theo (tránh rác DB)
  })
  @JoinColumn({ name: 'order_id' }) // Chỉ định rõ cột khóa ngoại là order_id
  order: Order;

  @Column({ type: 'int' })
  quantity: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => parseFloat(value),
    },
  })
  price: number;

  @Column({ type: 'int' })
  product_id: number;

  @ManyToOne(() => Product, (product) => product.order_items)
  @JoinColumn({ name: 'product_id' })
  product: Product;
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
