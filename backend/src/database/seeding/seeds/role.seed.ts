import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Permission } from 'src/modules/admin/permissions/permissions.entity';
import { Role } from 'src/modules/admin/roles/roles.entity';
import { Repository } from 'typeorm';

@Injectable()
export class RoleSeed {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,
    @InjectRepository(Permission)
    private readonly permissionRepo: Repository<Permission>,
  ) {}

  async run(): Promise<void> {
    const count = await this.roleRepo.count();
    if (count > 0) return;

    // lấy tất cả permission
    const allPermissions = await this.permissionRepo.find();

    // lọc permission cho Staff
    const staffPermissions = allPermissions.filter((p) =>
      p.code.startsWith('STAFF_VIEW'),
    );

    // tạo role Admin
    const adminRole = this.roleRepo.create({
      name: 'Admin',
      description: 'Full access to all system functions',
      permissions: allPermissions,
    });

    // tạo role Staff
    const staffRole = this.roleRepo.create({
      name: 'Staff',
      description: 'Limited access for daily operations',
      permissions: staffPermissions,
    });

    await this.roleRepo.save([adminRole, staffRole]);
  }
}
