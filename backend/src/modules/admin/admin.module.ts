import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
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
import { NotificationModule } from './notifications/notification.module';
import { FeedbackModule } from './feedbacks/feedback.module';
import { ArticlesModule } from './articles/article.module';
import { ProductImagesModule } from './product-images/product-images.module';
import { PaymentRefundsModule } from './payment-refunds/payment-refund.module';
import { LibraryModule } from './library/library.module';
import { ChatModule } from '../chat/chat.module';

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
    NotificationModule,
    FeedbackModule,
    ArticlesModule,
    ProductImagesModule,
    PaymentRefundsModule,
    LibraryModule,
    ChatModule,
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
