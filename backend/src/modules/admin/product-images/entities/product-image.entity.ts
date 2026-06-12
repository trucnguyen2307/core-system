import { AfterLoad, Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from 'src/common/base/base.entity';
import { Product } from '../../products/entities/product.entity';
import { getBackendUrl } from 'src/common/helpers/base-url.helper';

@Entity('product_images')
export class ProductImage extends BaseEntity {
  @Column({ name: 'product_id', type: 'int' })
  product_id: number;

  @Column({ name: 'image_url', type: 'varchar', length: 255 })
  image_url: string;

  @AfterLoad()
  updateImageUrl() {
    const baseUrl = getBackendUrl();
    if (this.image_url && !this.image_url.startsWith('http')) {
      this.image_url = `${baseUrl}/${this.image_url}`;
    }
  }

  @ManyToOne(() => Product, (product) => product.product_images, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'product_id' })
  product: Product;
}
