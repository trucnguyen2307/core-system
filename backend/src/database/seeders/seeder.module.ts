import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeederService } from './seeder.service';
import { PermissionSeeder } from './permission.seeder';
import { RoleSeeder } from './role.seeder';
import { StaffSeeder } from './staff.seeder';
import { Permission } from 'src/modules/permissions/permissions.entity';
import { Role } from 'src/modules/roles/roles.entity';
import { Staff } from 'src/modules/staffs/staffs.entity';
import { appConfig } from 'src/configs/app.config';

@Module({
  imports: [
    TypeOrmModule.forRoot(appConfig.database),

    TypeOrmModule.forFeature([Permission, Role, Staff]),
  ],
  providers: [PermissionSeeder, RoleSeeder, StaffSeeder, SeederService],
})
export class SeederModule {}
