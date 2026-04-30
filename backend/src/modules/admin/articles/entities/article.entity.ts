import { BaseEntity } from 'src/common/base/base.entity';
import { ArticleType } from 'src/common/enums/article-type.enum';
import { Entity, Column, BeforeInsert, BeforeUpdate, AfterLoad } from 'typeorm';

@Entity('articles')
export class Article extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'enum', enum: ArticleType, default: ArticleType.ABOUT })
  type: ArticleType;

  @Column({ type: 'varchar', nullable: true })
  image: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'json', nullable: true })
  metadata: Record<string, any>;

  @AfterLoad()
  updateImage() {
    const baseUrl = 'http://localhost:3000';
    if (!this.image) {
      this.image = `${baseUrl}/assets/images/noimage.png`;
      return;
    }
    if (!this.image.startsWith('http')) {
      this.image = `${baseUrl}/${this.image}`;
    }
  }
}
