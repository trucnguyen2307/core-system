import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cart } from './cart.entity';
import { CartItem } from '../cart_item/cart-item.entity';
import { Product } from '../products/entities/product.entity';
import { Order } from '../orders/orders.entity';
import { OrderItem } from '../order-item/order-items.entity';
import { PaymentMethod } from '../payment-methods/payment-methods.entity';
import { DeliveryMethod } from '../delivery-methods/delivery-method.entity';
import { CartsService } from './cart.service';
import { CartController } from './cart.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Cart,
      CartItem,
      Product,
      Order,
      OrderItem,
      PaymentMethod,
      DeliveryMethod,
    ]),
  ],
  providers: [CartsService],
  controllers: [CartController],
  exports: [CartsService],
})
export class CartModule {}
