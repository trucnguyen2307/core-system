import { Module } from '@nestjs/common';
import { StaffsModule } from './staffs/staffs.module';
import { RolesModule } from './roles/roles.module';
import { PermissionsModule } from './permissions/permissions.module';

@Module({
  imports: [RolesModule, PermissionsModule, StaffsModule],
  exports: [RolesModule, PermissionsModule, StaffsModule],
})
export class AdminModule {}
