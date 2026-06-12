import {
  AfterLoad,
  Entity,
  Column,
  JoinColumn,
  ManyToOne,
} from 'typeorm';
import { OrderItem } from '../order-item/order-items.entity';
import { Product } from '../products/entities/product.entity';
import { User } from '../users/user.entity';
import { Staff } from '../staffs/staffs.entity';
import { BaseEntity } from 'src/common/base/base.entity';
import { getBackendUrl } from 'src/common/helpers/base-url.helper';

@Entity('feedbacks')
export class Feedback extends BaseEntity {
  @Column({ type: 'int', nullable: true })
  rating: number | null;

  @Column({ type: 'text', nullable: true })
  comment: string;

  @Column({ type: 'json', nullable: true })
  images: string[];

  @AfterLoad()
  setImageUrls() {
    if (!Array.isArray(this.images)) return;

    const baseUrl = getBackendUrl();

    this.images = this.images.map((image) => {
      if (!image || image.startsWith('http') || image.startsWith('data:')) {
        return image;
      }

      return `${baseUrl}/${image}`;
    });
  }

  @Column({ type: 'boolean', default: false })
  status: boolean;

  @ManyToOne(() => OrderItem, (orderItem) => orderItem.feedbacks)
  @JoinColumn({ name: 'order_item_id' })
  orderItem: OrderItem;

  @Column({ name: 'order_item_id', type: 'int' })
  order_item_id: number;

  @ManyToOne(() => Product, (product) => product.feedbacks)
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ name: 'product_id', type: 'int' })
  product_id: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'user_id', type: 'uuid' })
  user_id: string;

  @ManyToOne(() => Staff, (staff) => staff.feedbacks, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'staff_id' })
  staff: Staff | null;

  @Column({ name: 'staff_id', type: 'uuid', nullable: true })
  staff_id: string | null;
}
