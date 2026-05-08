import { BaseEntity } from 'src/common/base/base.entity';
import { Column, Entity, OneToMany } from 'typeorm';
import { Payment } from '../payment/payment.entity';

@Entity('payment_methods')
export class PaymentMethod extends BaseEntity {
  @Column({ unique: true })
  code: string;

  @Column()
  name: string;

  @Column({ default: true })
  is_active: boolean;

  @OneToMany(() => Payment, (payment) => payment.payment_method)
  payments: Payment[];
}
