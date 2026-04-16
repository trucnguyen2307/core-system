import {
  Entity,
  Column,
  ManyToOne,
  DeleteDateColumn,
  JoinColumn,
  OneToMany,
  Index,
  AfterLoad,
} from 'typeorm';
import { Category } from 'src/modules/admin/categories/entities/category.entity';
import { OrderItem } from '../../order-item/order-items.entity';
import { BaseEntity } from 'src/common/base/base.entity';

@Entity('products')
export class Product extends BaseEntity {
  @Column({ type: 'varchar', length: 7, unique: true })
  product_code: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  image_url: string;

  @AfterLoad()
  updateImageUrl() {
    const baseUrl = 'http://localhost:3000';

    if (!this.image_url) {
      this.image_url = `${baseUrl}/assets/images/noimage.png`;
      return;
    }

    if (!this.image_url.startsWith('http')) {
      this.image_url = `${baseUrl}/${this.image_url}`;
    }
  }

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'int', default: 0 })
  stock: number;

  @Column({ type: 'tinyint', width: 4, default: 1 })
  isActive: boolean;

  // 🔗 RELATION
  @Column({ type: 'int' })
  category_id: number;

  @ManyToOne(() => Category, (category) => category.products)
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @OneToMany(() => OrderItem, (orderItem) => orderItem.product_id)
  order_items: OrderItem[];

  @DeleteDateColumn({ type: 'datetime', precision: 6, nullable: true })
  deletedAt: Date;
}
