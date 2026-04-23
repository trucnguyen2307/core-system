import { Module } from '@nestjs/common';
import { ClientCartController } from './client-cart.controller';
import { CartModule } from 'src/modules/admin/cart/cart.module';
import { PaymentMethodModule } from 'src/modules/admin/payment-methods/payment-methods.module';
import { DeliveryMethodModule } from 'src/modules/admin/delivery-methods/delivery-method.module';

@Module({
  imports: [CartModule, PaymentMethodModule, DeliveryMethodModule],
  controllers: [ClientCartController],
})
export class ClientCartModule {}
