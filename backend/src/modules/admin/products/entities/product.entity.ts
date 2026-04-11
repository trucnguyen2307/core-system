import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Category } from 'src/modules/admin/categories/entities/category.entity';
import { OrderItem } from '../../order-item/order-items.entity';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn() // Đã chuyển về kiểu INT tự động tăng
  id: number;

  @Column({ length: 7, unique: true }) // Đây là nơi lưu mã GA00001
  product_code: string;

  @Column()
  name: string;

  @Column('text', { nullable: true })
  description: string;

  @Column('decimal', { precision: 10, scale: 2 })
  price: number;

  @Column({ default: 0 })
  stock: number;

  @Column({ default: true })
  isActive: boolean;

  @ManyToOne(() => Category, (category) => category.products)
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @OneToMany(() => OrderItem, (orderItem) => orderItem.product_id)
  order_items: OrderItem[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
