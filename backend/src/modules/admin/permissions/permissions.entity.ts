import {
  Column,
  Entity,
  Index,
  ManyToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Role } from '../roles/roles.entity';

@Entity('permissions')
export class Permission {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column()
  name: string;

  @Column()
  url: string;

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
  roles: Role[];
}
