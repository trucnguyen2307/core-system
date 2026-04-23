import { Injectable } from '@nestjs/common';
import { PermissionSeed } from './seeds/permission.seed';
import { RoleSeed } from './seeds/role.seed';
import { StaffSeed } from './seeds/staff.seed';
import { OrderSeed } from './seeds/order.seed';
import { CategoriesSeed } from './seeds/category.seed';
import { ProductSeed } from './seeds/product.seed';
import { OrderItemSeed } from './seeds/order-item.seed';
import { UserSeed } from './seeds/user.seed';
import { DeliveryMethodsSeed } from './seeds/delivery-methods';
import { PaymentMethodsSeed } from './seeds/payment-method.seed';
import { CartItemSeed } from './seeds/cart-item.seed';
import { CartSeed } from './seeds/cart.seed';

@Injectable()
export class SeedingService {
  constructor(
    private readonly permissionSeed: PermissionSeed,
    private readonly roleSeed: RoleSeed,
    private readonly staffSeed: StaffSeed,
    private readonly orderSeed: OrderSeed,
    private readonly categoriesSeed: CategoriesSeed,
    private readonly productSeed: ProductSeed,
    private readonly orderItemSeed: OrderItemSeed,
    private readonly userSeed: UserSeed,
    private readonly deliveryMethods: DeliveryMethodsSeed,
    private readonly paymentMethodSeed: PaymentMethodsSeed,
    private readonly cartSeed: CartSeed,
    private readonly cartItemSeed: CartItemSeed,
  ) {}

  async run(): Promise<void> {
    console.log('--- Bắt đầu quá trình Seeding ---');
    await this.roleSeed.run();
    await this.permissionSeed.run();
    await this.staffSeed.run();
    await this.userSeed.run();
    await this.categoriesSeed.run();
    await this.productSeed.run();
    await this.deliveryMethods.run();
    await this.paymentMethodSeed.run();
    await this.cartSeed.run();
    await this.cartItemSeed.run();
    await this.orderSeed.run();
    await this.orderItemSeed.run();
  }
}
