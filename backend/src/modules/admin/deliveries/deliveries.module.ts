import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Delivery } from './deliveries.entity';
import { DeliveryController } from './deliveries.controller';
import { DeliveryService } from './deliveries.service';
import { Staff } from '../staffs/staffs.entity';
import { Order } from '../orders/orders.entity';
import { OrdersService } from '../orders/orders.service';
import { Product } from '../products/entities/product.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Delivery, Staff, Order, Product])],
  controllers: [DeliveryController],
  providers: [DeliveryService, OrdersService],
  exports: [DeliveryService],
})
export class DeliveryModule {}
