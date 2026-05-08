import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ChatMessage } from './chat-message.entity';
import { ChatRoomStatus } from 'src/common/enums/chat-room-status.enum';
import { User } from 'src/modules/admin/users/user.entity';
import { Order } from 'src/modules/admin/orders/orders.entity';
import { Staff } from 'src/modules/admin/staffs/staffs.entity';

@Entity('chat_rooms')
// Ràng buộc: Một User chỉ có 1 phòng CSKH tổng quát (khi order_id là null)
@Index(['customerId', 'type'], {
  unique: true,
  where: "order_id IS NULL AND type = 'GENERAL'",
})
// Ràng buộc: Một Đơn hàng chỉ có duy nhất 1 phòng chat
@Index(['orderId'], { unique: true, where: 'order_id IS NOT NULL' })
export class ChatRoom {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', default: 'GENERAL' }) // 'GENERAL' hoặc 'ORDER'
  type: string;

  // Nối với khách hàng
  @Column({ name: 'customer_id', type: 'uuid' })
  customerId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'customer_id' })
  customer: User;

  // Nối với đơn hàng (Có thể null nếu là chat CSKH)
  @Column({ name: 'order_id', type: 'uuid', nullable: true })
  orderId: string | null;

  @ManyToOne(() => Order)
  @JoinColumn({ name: 'order_id' })
  order: Order;

  // Nối với nhân viên đang trực phòng này
  @Column({ name: 'assigned_staff_id', type: 'uuid', nullable: true })
  assignedStaffId: string | null;

  @ManyToOne(() => Staff)
  @JoinColumn({ name: 'assigned_staff_id' })
  assignedStaff: Staff;

  @Column({
    type: 'enum',
    enum: ChatRoomStatus,
    default: ChatRoomStatus.ONLINE,
  })
  status: ChatRoomStatus;

  @OneToMany(() => ChatMessage, (message) => message.room)
  messages: ChatMessage[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
