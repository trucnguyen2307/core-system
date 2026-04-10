import { Injectable } from '@nestjs/common';
import { PermissionSeed } from './seeds/permission.seed';
import { RoleSeed } from './seeds/role.seed';
import { StaffSeed } from './seeds/staff.seed';
import { OrderSeed } from './seeds/order.seed';

@Injectable()
export class SeedingService {
  constructor(
    private readonly permissionSeed: PermissionSeed,
    private readonly roleSeed: RoleSeed,
    private readonly staffSeed: StaffSeed,
    private readonly orderSeed: OrderSeed,
  ) {}

  async run(): Promise<void> {
    console.log('--- Bắt đầu quá trình Seeding ---');
    await this.roleSeed.run();
    await this.permissionSeed.run();
    await this.staffSeed.run();
    await this.orderSeed.run();
  }
}
