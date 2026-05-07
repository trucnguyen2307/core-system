import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Delivery } from './deliveries.entity';
import { DeliveryController } from './deliveries.controller';
import { DeliveryService } from './deliveries.service';
import { Staff } from '../staffs/staffs.entity';
import { Order } from '../orders/orders.entity';
import { OrderItem } from '../order-item/order-items.entity';
import { OrdersService } from '../orders/orders.service';
import { Product } from '../products/entities/product.entity';
import { SocketService } from 'src/modules/socket/socket.service';
import { SocketModule } from 'src/modules/socket/socket.module';
import { NotificationModule } from '../notifications/notification.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Delivery, Staff, Order, OrderItem, Product]),
    SocketModule,
    NotificationModule,
  ],
  controllers: [DeliveryController],
  providers: [DeliveryService, OrdersService],
  exports: [DeliveryService],
})
export class DeliveryModule {}
