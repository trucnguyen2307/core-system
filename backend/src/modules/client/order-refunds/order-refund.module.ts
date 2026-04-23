import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderRefund } from 'src/modules/admin/order-refunds/order-refund.entity';
import { OrderRefundController } from './order-refund.controller';
import { OrderRefundService } from './order-refund.service';
import { Order } from 'src/modules/admin/orders/orders.entity';
import { OrderItem } from 'src/modules/admin/order-item/order-items.entity';

@Module({
  imports: [TypeOrmModule.forFeature([OrderRefund, Order, OrderItem])],
  controllers: [OrderRefundController],
  providers: [OrderRefundService],
  exports: [OrderRefundService],
})
export class OrderRefundModule {}
