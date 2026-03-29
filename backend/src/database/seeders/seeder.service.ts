import { Injectable } from '@nestjs/common';
import { PermissionSeeder } from './permission.seeder';
import { RoleSeeder } from './role.seeder';
import { StaffSeeder } from './staff.seeder';

@Injectable()
export class SeederService {
  constructor(
    private readonly permissionSeeder: PermissionSeeder,
    private readonly roleSeeder: RoleSeeder,
    private readonly staffSeeder: StaffSeeder,
  ) {}

  async run() {
    await this.permissionSeeder.run();
    await this.roleSeeder.run();
    await this.staffSeeder.run();
  }
}
