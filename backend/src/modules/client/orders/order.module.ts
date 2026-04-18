import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from 'src/modules/admin/orders/orders.entity';
import { Product } from 'src/modules/admin/products/entities/product.entity';
import { User } from 'src/modules/admin/users/user.entity';
import { OrdersService } from './order.service';
import { OrdersController } from './order.controller';
@Module({
  imports: [TypeOrmModule.forFeature([Order, User, Product])],
  providers: [OrdersService],
  controllers: [OrdersController],
  exports: [OrdersService],
})
export class OrdersModule {}
