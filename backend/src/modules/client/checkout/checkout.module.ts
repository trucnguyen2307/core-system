import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CheckoutController } from './checkout.controller';
import { CheckoutService } from './checkout.service';
import { Cart } from 'src/modules/client/cart/cart.entity';
import { CartItem } from 'src/modules/client/cart-item/cart-item.entity';
import { Product } from 'src/modules/admin/products/entities/product.entity';
import { Order } from 'src/modules/admin/orders/orders.entity';
import { OrderItem } from 'src/modules/admin/order-item/order-items.entity';
import { PaymentMethod } from 'src/modules/admin/payment-methods/payment-methods.entity';
import { DeliveryMethod } from 'src/modules/admin/delivery-methods/delivery-method.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Cart, CartItem, Product, Order, OrderItem, PaymentMethod, DeliveryMethod]),
  ],
  controllers: [CheckoutController],
  providers: [CheckoutService],
})
export class ClientCheckoutModule {}
