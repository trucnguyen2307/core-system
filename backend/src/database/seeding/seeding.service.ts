import { Injectable } from '@nestjs/common';
import { PermissionSeed } from './seeds/permission.seed';
import { RoleSeed } from './seeds/role.seed';
import { StaffSeed } from './seeds/staff.seed';

@Injectable()
export class SeedingService {
  constructor(
    private readonly permissionSeed: PermissionSeed,
    private readonly roleSeed: RoleSeed,
    private readonly staffSeed: StaffSeed,
  ) {}

  async run(): Promise<void> {
    await this.roleSeed.run();
    await this.permissionSeed.run();
    await this.staffSeed.run();
  }
}
