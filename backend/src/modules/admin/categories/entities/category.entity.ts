import {
  Column,
  Entity,
  OneToMany,
  DeleteDateColumn,
  AfterLoad,
} from 'typeorm';
import { Product } from '../../products/entities/product.entity';
import { BaseEntity } from 'src/common/base/base.entity';
import { getBackendUrl } from 'src/common/helpers/base-url.helper';
@Entity('categories')
export class Category extends BaseEntity {
  @Column({ type: 'char', length: 2, unique: true })
  category_code: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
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

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'tinyint', width: 4, default: 1 })
  isActive: boolean;

  @OneToMany(() => Product, (product) => product.category)
  products: Product[];

  @DeleteDateColumn({ type: 'datetime', precision: 6, nullable: true })
  deletedAt: Date;
}
