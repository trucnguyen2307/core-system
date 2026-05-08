import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CheckoutController } from './checkout.controller';
import { CheckoutService } from './checkout.service';
import { PaypalService } from './paypal.service';
import { Cart } from 'src/modules/client/cart/cart.entity';
import { CartItem } from 'src/modules/client/cart-item/cart-item.entity';
import { PaymentMethod } from 'src/modules/admin/payment-methods/payment-methods.entity';
import { DeliveryMethod } from 'src/modules/admin/delivery-methods/delivery-method.entity';
import { OrdersModule } from '../orders/order.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Cart, CartItem, PaymentMethod, DeliveryMethod]),
    OrdersModule,
  ],
  controllers: [CheckoutController],
  providers: [CheckoutService, PaypalService],
})
export class ClientCheckoutModule {}
