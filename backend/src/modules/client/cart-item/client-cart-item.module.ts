import { Module } from '@nestjs/common';
import { ClientCartItemController } from './client-cart-item.controller';
import { CartItemModule } from 'src/modules/admin/cart_item/cart-item.module';

@Module({
  imports: [CartItemModule],
  controllers: [ClientCartItemController],
})
export class ClientCartItemModule {}
