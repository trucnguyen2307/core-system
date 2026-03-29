import { Module } from '@nestjs/common';
import { UsersModule } from './users/users.module';
import { StaffsModule } from './staffs/staffs.module';
import { RolesModule } from './roles/roles.module';
import { PermissionsModule } from './permissions/permissions.module';

@Module({
  imports: [UsersModule, RolesModule, PermissionsModule, StaffsModule],
  exports: [UsersModule, RolesModule, PermissionsModule, StaffsModule],
})
export class FeaturesModule {}
