import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from 'src/common/guard/jwt-auth.guard';
import { AuthModule } from './auth/auth.module';
import { PermissionsModule } from './permissions/permissions.module';
import { RolesModule } from './roles/roles.module';
import { StaffsModule } from './staffs/staffs.module';
import { PermissionGuard } from 'src/common/guard/admin/permission.guard';
import { OrdersModule } from './orders/orders.module';
import { OrderItemsModule } from './order-item/order-items.module';
import { CategoriesModule } from './categories/categories.module';
import { ProductsModule } from './products/products.module';
import { PaymentsModule } from './payment/payments.module';
import { UsersModule } from './users/user.module';

@Module({
  imports: [
    AuthModule,
    RolesModule,
    PermissionsModule,
    StaffsModule,
    OrdersModule,
    OrderItemsModule,
    CategoriesModule,
    ProductsModule,
    PaymentsModule,
    UsersModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: PermissionGuard,
    },
  ],
  exports: [
    AuthModule,
    RolesModule,
    PermissionsModule,
    StaffsModule,
    OrdersModule,
    OrderItemsModule,
    CategoriesModule,
    ProductsModule,
    PaymentsModule,
    UsersModule,
  ],
})
export class AdminModule {}
