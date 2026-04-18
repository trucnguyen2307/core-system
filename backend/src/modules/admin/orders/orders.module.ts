import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RefreshToken } from '../refresh-token/refresh-token.entity';
import { Order } from './orders.entity';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { Product } from '../products/entities/product.entity';
import { User } from '../users/user.entity';
import { Staff } from '../staffs/staffs.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, RefreshToken, User, Product]),
  ],
  providers: [OrdersService],
  controllers: [OrdersController],
  exports: [OrdersService],
})
export class OrdersModule {}
