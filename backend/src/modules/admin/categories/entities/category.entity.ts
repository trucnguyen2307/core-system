import {
  Column,
  Entity,
  OneToMany,
  DeleteDateColumn,
} from 'typeorm';
import { Product } from '../../products/entities/product.entity';
import { BaseEntity } from 'src/common/base/base.entity';
@Entity('categories')
export class Category extends BaseEntity {
  // 💡 id, sort, createdAt, updatedAt đã được kế thừa từ BaseEntity

  @Column({ type: 'char', length: 2, unique: true })
  category_code: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  image_url: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'tinyint', width: 4, default: 1 })
  isActive: boolean;

  @OneToMany(() => Product, (product) => product.category)
  products: Product[];

  @DeleteDateColumn({ type: 'datetime', precision: 6, nullable: true })
  deletedAt: Date;
}