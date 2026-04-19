import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { OrdersModule } from './orders/order.module';

@Module({
  imports: [AuthModule, OrdersModule],
  exports: [AuthModule],
})
export class ClientModule {}
