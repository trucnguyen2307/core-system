import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CheckoutController } from './checkout.controller';
import { CheckoutService } from './checkout.service';
import { Cart } from 'src/modules/client/cart/cart.entity';
import { CartItem } from 'src/modules/client/cart-item/cart-item.entity';
import { OrdersModule } from '../orders/order.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Cart, CartItem]),
    OrdersModule,
  ],
  controllers: [CheckoutController],
  providers: [CheckoutService],
})
export class ClientCheckoutModule {}
