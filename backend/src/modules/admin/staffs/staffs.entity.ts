import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { RefreshToken } from '../refresh-token/refresh-token.entity';
import { Role } from '../roles/roles.entity';
import { AccountStatus } from 'src/common/enums/account-status.enum';
import { Exclude } from 'class-transformer';
import { AccountType } from 'src/common/enums/account-type.enum';

@Entity('staffs')
export class Staff {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ default: 1 })
  sort: number;

  @Column({
    type: 'enum',
    enum: AccountType,
    default: AccountType.STAFF,
  })
  type: AccountType;

  @Column({ unique: true })
  email: string;

  @Exclude()
  @Column()
  password: string;

  @Column({ nullable: true })
  name: string;

  @Column({
    type: 'enum',
    enum: AccountStatus,
    default: AccountStatus.ACTIVE,
  })
  status: AccountStatus;

  // 🔗 RELATION
  @Column()
  role_id: number;

  @ManyToOne(() => Role, (role) => role.staffs)
  @JoinColumn({ name: 'role_id' })
  role: Role;

  @Exclude()
  @OneToMany(() => RefreshToken, (rt) => rt.staff)
  refreshTokens: RefreshToken[];

  @Column({ type: 'timestamp', nullable: true })
  lastLoginAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
