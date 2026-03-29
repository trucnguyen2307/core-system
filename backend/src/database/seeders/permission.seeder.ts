import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Permission } from 'src/modules/permissions/permissions.entity';
import { Repository } from 'typeorm';

@Injectable()
export class PermissionSeeder {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepo: Repository<Permission>,
  ) {}

  async run() {
    const count = await this.permissionRepo.count();
    if (count > 0) return;

    const permissions = [
      { name: 'View users', url: '/api/users', method: 'GET', sort: 1 },
      { name: 'Create Staff', url: '/api/users', method: 'POST', sort: 2 },
      { name: 'Update Staff', url: '/api/users/:id', method: 'PUT', sort: 3 },
      {
        name: 'Delete Staff',
        url: '/api/users/:id',
        method: 'DELETE',
        sort: 4,
      },
      {
        name: 'Change Password',
        url: '/api/users/change-password',
        method: 'PATCH',
        sort: 5,
      },
      {
        name: 'Block Staff',
        url: '/api/users/block/:id',
        method: 'PATCH',
        sort: 6,
      },
    ];

    await this.permissionRepo.save(this.permissionRepo.create(permissions));
    console.log('Seeding permissions completed');
  }
}
