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
import { OrderRefundModule } from './order-refunds/order-refund.module';
import { DeliveryModule } from './deliveries/deliveries.module';
import { DeliveryMethodModule } from './delivery-methods/delivery-method.module';
import { PaymentMethodModule } from './payment-methods/payment-methods.module';

@Module({
  imports: [
    AuthModule,
    RolesModule,
    PermissionsModule,
    StaffsModule,
    OrdersModule,
    OrderRefundModule,
    OrderItemsModule,
    CategoriesModule,
    ProductsModule,
    PaymentsModule,
    UsersModule,
    DeliveryModule,
    DeliveryMethodModule,
    PaymentMethodModule,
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
    CategoriesModule,
    UsersModule,
    PaymentsModule,
  ],
})
export class AdminModule {}
