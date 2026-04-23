import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { ClientProductsModule } from './products/product.module';
import { ClientCategoriesModule } from './categories/categories.module';
import { OrdersModule } from './orders/order.module';
import { ContactModule } from '../admin/contact/contact.module';
@Module({
  imports: [
    AuthModule,
    ClientProductsModule,
    ClientCategoriesModule,
    OrdersModule,
    ContactModule,
  ],
  exports: [AuthModule],
})
export class ClientModule {}
