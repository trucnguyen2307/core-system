import { Module } from '@nestjs/common';
import { StaffsModule } from './staffs/staffs.module';
import { RolesModule } from './roles/roles.module';
import { PermissionsModule } from './permissions/permissions.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [AuthModule, RolesModule, PermissionsModule, StaffsModule],
  exports: [AuthModule, RolesModule, PermissionsModule, StaffsModule],
})
export class AdminModule {}
