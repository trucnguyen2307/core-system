import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { ClientProductsModule } from './products/product.module';
import { ClientCategoriesModule } from './categories/categories.module';
import { OrdersModule } from './orders/order.module';
import { ContactModule } from '../admin/contact/contact.module';
import { ClientCartModule } from './cart/client-cart.module';
import { ClientCartItemModule } from './cart-item/client-cart-item.module';
import { ClientCheckoutModule } from './checkout/checkout.module';
import { ClientArticlesModule } from './articles/article.module';
import { ClientFeedbackModule } from './feedbacks/feedback.module';
import { ClientBlogsModule } from './blogs/blog.module';

import { OrderRefundModule } from './order-refunds/order-refund.module';
@Module({
  imports: [
    AuthModule,
    ClientProductsModule,
    ClientCategoriesModule,
    OrdersModule,
    ContactModule,
    ClientCartModule,
    ClientCartItemModule,
    OrderRefundModule,
    ClientCheckoutModule,
    ClientArticlesModule,
    ClientBlogsModule,
    ClientFeedbackModule,
  ],
  exports: [AuthModule],
})
export class ClientModule {}
