import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Delivery } from '../deliveries/deliveries.entity';
import { BaseEntity } from 'src/common/base/base.entity';

@Entity('delivery_methods')
export class DeliveryMethod extends BaseEntity {
  @Column({ name: 'code', type: 'varchar', length: 20, unique: true })
  code: string;

  @Column({ name: 'name', type: 'varchar', length: 100 })
  name: string;

  @Column({
    name: 'price',
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0,
  })
  price: number;

  @Column({ name: 'estimated_time', type: 'varchar', length: 100 })
  estimated_time: string;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  is_active: boolean;

  @OneToMany(() => Delivery, (delivery) => delivery.delivery_method)
  deliveries: Delivery[];
}
