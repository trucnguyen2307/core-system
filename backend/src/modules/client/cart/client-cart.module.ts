import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClientCartController } from './client-cart.controller';
import { ClientCartService } from './cart.service';
import { Cart } from 'src/modules/client/cart/cart.entity';
import { CartItem } from 'src/modules/client/cart-item/cart-item.entity';
import { Product } from 'src/modules/admin/products/entities/product.entity';
import { PaymentMethodModule } from 'src/modules/admin/payment-methods/payment-methods.module';
import { DeliveryMethodModule } from 'src/modules/admin/delivery-methods/delivery-method.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Cart, CartItem, Product]),
    PaymentMethodModule,
    DeliveryMethodModule,
  ],
  controllers: [ClientCartController],
  providers: [ClientCartService],
  exports: [ClientCartService],
})
export class ClientCartModule {}
