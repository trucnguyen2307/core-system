import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClientCartItemController } from './client-cart-item.controller';
import { CartItemService } from './cart-item.service';
import { CartItem } from './cart-item.entity';
import { ClientCartModule } from 'src/modules/client/cart/client-cart.module';

@Module({
  imports: [TypeOrmModule.forFeature([CartItem]), ClientCartModule],
  controllers: [ClientCartItemController],
  providers: [CartItemService],
  exports: [CartItemService],
})
export class ClientCartItemModule {}
