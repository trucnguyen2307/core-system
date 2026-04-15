import {
  Column,
  Entity,
  Index,
  JoinTable,
  ManyToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Role } from '../roles/roles.entity';
import { BaseEntity } from 'src/common/base/base.entity';

@Entity('permissions')
export class Permission extends BaseEntity {
  @Column()
  name: string;

  @Index({ unique: true })
  @Column()
  code: string;

  @Index()
  @Column()
  module: string;

  @Column({ nullable: true })
  description: string;

  // 🔗 RELATION

  @ManyToMany(() => Role, (role) => role.permissions)
  @JoinTable({
    name: 'role_permissions',
    joinColumn: { name: 'permission_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'role_id', referencedColumnName: 'id' },
  })
  roles: Role[];
}
