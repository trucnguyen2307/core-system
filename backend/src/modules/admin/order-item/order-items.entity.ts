import { BaseEntity } from 'src/common/base/base.entity';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { Order } from '../orders/orders.entity';
import { Product } from '../products/entities/product.entity';
import { OrderItemStatus } from 'src/common/enums/oder-item-status.enum';

@Entity('order_items')
export class OrderItem extends BaseEntity {
  @Column()
  order_id: string;

  @Column({ type: 'int', default: 1 })
  sort: number;

  @Column({ type: 'int' })
  quantity: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => parseFloat(value),
    },
  })
  price: number;

  @Column({ type: 'int' })
  product_id: number;

  @Column({
    type: 'enum',
    enum: OrderItemStatus,
  })
  status: OrderItemStatus;

  @ManyToOne(() => Product, (product) => product.order_items)
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @ManyToOne(() => Order, (order) => order.order_items, {
    onDelete: 'CASCADE', // Nếu xóa Order, toàn bộ OrderItem bên trong sẽ tự động bốc hơi theo (tránh rác DB)
  })
  @JoinColumn({ name: 'order_id' })
  order: Order;
}
