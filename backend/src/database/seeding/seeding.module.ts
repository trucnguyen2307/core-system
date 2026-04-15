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
  ],
})
export class SeedingModule {}
