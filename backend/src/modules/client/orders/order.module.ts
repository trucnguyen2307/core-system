import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from 'src/modules/admin/orders/orders.entity';
import { Product } from 'src/modules/admin/products/entities/product.entity';
import { OrdersService } from './order.service';
import { OrdersController } from './order.controller';
import { OrderItem } from 'src/modules/admin/order-item/order-items.entity';
import { DeliveryMethod } from 'src/modules/admin/delivery-methods/delivery-method.entity';
import { PaymentMethod } from 'src/modules/admin/payment-methods/payment-methods.entity';
import { Payment } from 'src/modules/admin/payment/payment.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Order,
      Product,
      OrderItem,
      DeliveryMethod,
      PaymentMethod,
      Payment,
    ]),
  ],
  providers: [OrdersService],
  controllers: [OrdersController],
  exports: [OrdersService],
})
export class OrdersModule {}
