import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { BaseEntity } from 'src/common/base/base.entity';
import { OrderStatus } from 'src/common/enums/order-status.enum';
import { DeliveryType } from 'src/common/enums/delivery-type.enum';
import { Exclude } from 'class-transformer';

@Entity('orders')
export class Order {
  @Exclude()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // order_code: char(16)
  @Column({ type: 'char', length: 16, unique: true })
  order_code: string;

  // staff_id: char(36) - Độ dài 36 chuẩn cho chuỗi UUID, cho phép null nếu chưa có nhân viên xử lý
  @Column({ type: 'char', length: 36, nullable: true })
  staff_id: string;

  // user_id: char(36) - Độ dài 36 chuẩn cho chuỗi UUID
  @Column({ type: 'char', length: 36 })
  user_id: string;

  // shipping_address: linestring - TypeORM quản lý LineString thông qua kiểu 'geometry'
  @Column({
    type: 'geometry',
    spatialFeatureType: 'LineString',
    nullable: true, // Có thể null nếu user chưa nhập hoặc mua tại quầy
  })
  shipping_address: string;

  // status: enum
  @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.PENDING })
  status: OrderStatus;

  // delivery_type: enum
  @Column({ type: 'enum', enum: DeliveryType })
  delivery_type: DeliveryType;

  // total_amount: decimal(12,2)
  @Column({ type: 'decimal', precision: 12, scale: 2 })
  total_amount: number;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;

  // Các cột createAt (createdAt) và updateAt (updatedAt)
  // đã được tự động thêm vào nhờ kế thừa BaseEntity.
}
