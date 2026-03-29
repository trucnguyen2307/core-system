import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { databaseConfigOptions } from 'src/configs/database/database.config';
import { SeederService } from './seeder.service';
import { PermissionSeeder } from './permission.seeder';
import { RoleSeeder } from './role.seeder';
import { StaffSeeder } from './staff.seeder';
import { Permission } from 'src/modules/permissions/permissions.entity';
import { Role } from 'src/modules/roles/roles.entity';
import { Staff } from 'src/modules/staffs/staffs.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot(databaseConfigOptions),

    TypeOrmModule.forFeature([Permission, Role, Staff]),
  ],
  providers: [PermissionSeeder, RoleSeeder, StaffSeeder, SeederService],
})
export class SeederModule {}
