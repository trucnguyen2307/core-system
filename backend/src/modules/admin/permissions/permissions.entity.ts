import { Column, Entity, ManyToMany } from 'typeorm';

import { BaseEntity } from 'src/common/base/base.entity';
import { Role } from '../roles/roles.entity';

@Entity('permissions')
export class Permission extends BaseEntity {
  @Column()
  name: string;

  @Column()
  url: string;

  @Column({ default: 'GET' })
  method: string;

  @Column({ nullable: true })
  description: string;

  @ManyToMany(() => Role, (role) => role.permissions)
  roles: Role[];
}
