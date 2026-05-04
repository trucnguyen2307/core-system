import { BaseEntity } from 'src/common/base/base.entity';
import { Staff } from 'src/modules/admin/staffs/staffs.entity';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';

@Entity('blogs')
export class Blog extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ name: 'image_url', type: 'varchar', length: 500, nullable: true })
  image_url: string;

  @Column({ name: 'staff_id', type: 'varchar', length: 36 })
  staff_id: string;

  @ManyToOne(() => Staff, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'staff_id' })
  staff: Staff;
}
