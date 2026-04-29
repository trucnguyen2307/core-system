import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { PaymentMethod } from '../payment-methods/payment-methods.entity';
import { PaymentStatus } from 'src/common/enums/payment-status.enum';

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'bigint' })
  order_id: number;

  @Column({ name: 'payment_method_id', type: 'int' })
  payment_method_id: number;

  @ManyToOne(() => PaymentMethod)
  @JoinColumn({ name: 'payment_method_id' })
  payment_method: PaymentMethod;

  @Column({ type: 'enum', enum: PaymentStatus, nullable: false })
  status: PaymentStatus;

  @Column({ type: 'decimal', scale: 3 })
  amount: number;

  @Column({ type: 'varchar', length: 255, nullable: false })
  transaction_code: string;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;
}
