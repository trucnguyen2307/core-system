import { Module } from '@nestjs/common';
import { Cart } from './cart.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CartController } from './cart.controller';
import { User } from '../users/user.entity';
import { Product } from '../products/entities/product.entity';
import { CartsService } from './cart.service';

@Module({
  imports: [TypeOrmModule.forFeature([Cart, User, Product])],
  providers: [CartsService],
  controllers: [CartController],
  exports: [CartsService],
})
export class CartModule {}
