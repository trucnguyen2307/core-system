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

    const allPermissions = await this.permissionRepo.find();

    const roles: Partial<Role>[] = [
      {
        name: 'Admin',
        description: 'Full access to all system functions',
        sort: 1,
        permissions: allPermissions,
      },
      {
        name: 'Staff',
        description: 'Limited access for daily operations',
        sort: 2,
        permissions: allPermissions.filter((p) => p.method === 'GET'),
      },
    ];

    await this.roleRepo.save(this.roleRepo.create(roles));
  }
}
