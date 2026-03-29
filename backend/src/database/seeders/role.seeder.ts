import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Permission } from 'src/modules/permissions/permissions.entity';
import { Role } from 'src/modules/roles/roles.entity';
import { Repository } from 'typeorm';

@Injectable()
export class RoleSeeder {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,
    @InjectRepository(Permission)
    private readonly permissionRepo: Repository<Permission>,
  ) {}

  async run() {
    const count = await this.roleRepo.count();
    if (count > 0) return;

    const allPermissions = await this.permissionRepo.find();

    const roles = [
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

    console.log('Seeding roles completed');
  }
}
