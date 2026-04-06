import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from 'src/common/guard/jwt-auth.guard';
import { AuthModule } from './auth/auth.module';
import { PermissionsModule } from './permissions/permissions.module';
import { RolesModule } from './roles/roles.module';
import { StaffsModule } from './staffs/staffs.module';
import { PermissionGuard } from 'src/common/guard/admin/permission.guard';

@Module({
  imports: [AuthModule, RolesModule, PermissionsModule, StaffsModule],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: PermissionGuard,
    },
  ],
  exports: [AuthModule, RolesModule, PermissionsModule, StaffsModule],
})
export class AdminModule {}
