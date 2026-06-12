import {
  Entity,
  Column,
  ManyToOne,
  DeleteDateColumn,
  JoinColumn,
  OneToMany,
  AfterLoad,
} from 'typeorm';
import { Category } from 'src/modules/admin/categories/entities/category.entity';
import { getBackendUrl } from 'src/common/helpers/base-url.helper';
import { OrderItem } from '../../order-item/order-items.entity';
import { BaseEntity } from 'src/common/base/base.entity';
import { CartItem } from 'src/modules/client/cart-item/cart-item.entity';
import { Feedback } from '../../feedbacks/feedback.entity';
import { ProductImage } from '../../product-images/entities/product-image.entity';

@Entity('products')
export class Product extends BaseEntity {
  @Column({ name: 'product_code', type: 'varchar', length: 7, unique: true })
  product_code: string;

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name: string;

  @Column({ name: 'image_url', type: 'varchar', length: 255, nullable: true })
  image_url: string;

  @AfterLoad()
  updateImageUrl() {
    const baseUrl = getBackendUrl();
    if (!this.image_url) {
      this.image_url = `${baseUrl}/assets/images/noimage.png`;
      return;
    }
    if (!this.image_url.startsWith('http')) {
      this.image_url = `${baseUrl}/${this.image_url}`;
    }
  }

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string;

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

  @Column({ name: 'stock', type: 'int', default: 0 })
  stock: number;

  @Column({ name: 'is_active', type: 'tinyint', width: 4, default: 1 })
  isActive: boolean;

  @Column({ name: 'category_id', type: 'int', nullable: true })
  category_id: number;

  @ManyToOne(() => Category, (category) => category.products, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @OneToMany(() => OrderItem, (orderItem) => orderItem.product)
  order_items: OrderItem[];

  @OneToMany(() => CartItem, (cartItem) => cartItem.product)
  cart_items: CartItem[];

  @OneToMany(() => Feedback, (feedback) => feedback.product)
  feedbacks: Feedback[];

  @OneToMany(() => ProductImage, (productImage) => productImage.product)
  product_images: ProductImage[];

  @DeleteDateColumn({
    name: 'deleted_at',
    type: 'datetime',
    precision: 6,
    nullable: true,
  })
  deletedAt: Date;
}
