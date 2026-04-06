import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Permission } from 'src/modules/admin/permissions/permissions.entity';
import { Repository } from 'typeorm';

@Injectable()
export class PermissionSeed {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepo: Repository<Permission>,
  ) {}

  async run(): Promise<void> {
    const count = await this.permissionRepo.count();
    if (count > 0) return;

    const permissions: Partial<Permission>[] = [
      {
        name: 'View staff',
        url: '/admin/staffs',
        code: 'STAFF_VIEW',
        module: 'staff',
        description: 'Xem danh sách nhân viên',
      },
      {
        name: 'Create staff',
        url: '/admin/staffs',
        code: 'STAFF_CREATE',
        module: 'staff',
        description: 'Tạo nhân viên mới',
      },
      {
        name: 'Update staff',
        url: '/admin/staffs',
        code: 'STAFF_UPDATE',
        module: 'staff',
        description: 'Cập nhật thông tin nhân viên',
      },
      {
        name: 'Delete staff',
        url: '/admin/staffs',
        code: 'STAFF_DELETE',
        module: 'staff',
        description: 'Xóa nhân viên',
      },
    ];

    await this.permissionRepo.save(this.permissionRepo.create(permissions));
  }
}
