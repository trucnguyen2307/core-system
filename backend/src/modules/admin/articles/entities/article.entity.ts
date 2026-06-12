import { BaseEntity } from 'src/common/base/base.entity';
import { ArticleType } from 'src/common/enums/article-type.enum';
import { Entity, Column, AfterLoad } from 'typeorm';
import { getBackendUrl } from 'src/common/helpers/base-url.helper';

@Entity('articles')
export class Article extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'enum', enum: ArticleType, default: ArticleType.ARTICLE })
  type: ArticleType;

  @Column({ type: 'varchar', nullable: true })
  image: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'json', nullable: true })
  metadata: Record<string, any>;

  @AfterLoad()
  updateImage() {
    const baseUrl = getBackendUrl();
    if (!this.image) {
      this.image = `${baseUrl}/assets/images/noimage.png`;
      return;
    }
    if (!this.image.startsWith('http')) {
      this.image = `${baseUrl}/${this.image}`;
    }
  }
}
