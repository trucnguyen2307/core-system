import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppConfigModule } from 'src/config/app-config.module';
import { Permission } from 'src/modules/admin/permissions/permissions.entity';
import { Role } from 'src/modules/admin/roles/roles.entity';
import { Staff } from 'src/modules/admin/staffs/staffs.entity';
import { DatabaseModule } from '../database.module';
import { SeedingService } from './seeding.service';
import { PermissionSeed } from './seeds/permission.seed';
import { RoleSeed } from './seeds/role.seed';
import { StaffSeed } from './seeds/staff.seed';
import { DiscoveryModule } from '@nestjs/core';
import { RolesModule } from 'src/modules/admin/roles/roles.module';
import { PermissionsModule } from 'src/modules/admin/permissions/permissions.module';
import { StaffsModule } from 'src/modules/admin/staffs/staffs.module';
import { OrderSeed } from './seeds/order.seed';
import { Order } from 'src/modules/admin/orders/orders.entity';
import { Category } from 'src/modules/admin/categories/entities/category.entity';
import { CategoriesSeed } from './seeds/category.seed';
import { Product } from 'src/modules/admin/products/entities/product.entity';
import { ProductSeed } from './seeds/product.seed';
import { OrderItem } from 'src/modules/admin/order-item/order-items.entity';
import { OrderItemSeed } from './seeds/order-item.seed';
import { User } from 'src/modules/admin/users/user.entity';
import { UserSeed } from './seeds/user.seed';
import { DeliveryMethod } from 'src/modules/admin/delivery-methods/delivery-method.entity';
import { DeliveryMethodsSeed } from './seeds/delivery-methods';
import { PaymentMethod } from 'src/modules/admin/payment-methods/payment-methods.entity';
import { PaymentMethodsSeed } from './seeds/payment-method.seed';
import { Cart } from 'src/modules/client/cart/cart.entity';
import { CartItem } from 'src/modules/client/cart-item/cart-item.entity';
import { CartItemSeed } from './seeds/cart-item.seed';
import { CartSeed } from './seeds/cart.seed';
import { Payment } from 'src/modules/admin/payment/payment.entity';
import { OrderRefund } from 'src/modules/admin/order-refunds/order-refund.entity';
import { Feedback } from 'src/modules/admin/feedbacks/feedback.entity';
import { Article } from 'src/modules/admin/articles/entities/article.entity';
import { ArticleSeed } from './seeds/article.seed';
import { Blog } from 'src/modules/admin/blogs/entities/blog.entity';
import { BlogSeed } from './seeds/blog.seed';

@Module({
  imports: [
    AppConfigModule,
    DatabaseModule,
    TypeOrmModule.forFeature([
      Permission,
      Role,
      Staff,
      Order,
      Category,
      Product,
      OrderItem,
      User,
      DeliveryMethod,
      PaymentMethod,
      Cart,
      CartItem,
      Payment,
      OrderRefund,
      Feedback,
      Article,
      Blog,
    ]),
    DiscoveryModule,
    RolesModule,
    PermissionsModule,
    StaffsModule,
  ],
  providers: [
    PermissionSeed,
    RoleSeed,
    StaffSeed,
    SeedingService,
    OrderSeed,
    CategoriesSeed,
    ProductSeed,
    OrderSeed,
    OrderItemSeed,
    UserSeed,
    DeliveryMethodsSeed,
    PaymentMethodsSeed,
    CartSeed,
    CartItemSeed,
    ArticleSeed,
    BlogSeed,
  ],
})
export class SeedingModule {}
