import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CheckoutController } from './checkout.controller';
import { CheckoutService } from './checkout.service';
import { Cart } from 'src/modules/client/cart/cart.entity';
import { CartItem } from 'src/modules/client/cart-item/cart-item.entity';
import { User } from 'src/modules/admin/users/user.entity';
import { PaymentMethod } from 'src/modules/admin/payment-methods/payment-methods.entity';
import { OrdersModule } from '../orders/order.module';
import { MailModule } from 'src/modules/admin/mail/mail.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Cart, CartItem, User, PaymentMethod]),
    OrdersModule,
    MailModule,
  ],
  controllers: [CheckoutController],
  providers: [CheckoutService],
})
export class ClientCheckoutModule {}
