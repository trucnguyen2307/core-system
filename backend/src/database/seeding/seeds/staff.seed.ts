import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { StaffStatus } from 'src/common/enums/staff-status.enum';
import { Role } from 'src/modules/admin/roles/roles.entity';

import { Staff } from 'src/modules/admin/staffs/staffs.entity';
import { Repository } from 'typeorm';

@Injectable()
export class StaffSeed {
  constructor(
    @InjectRepository(Staff)
    private readonly staffRepo: Repository<Staff>,
    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,
  ) {}

  async run(): Promise<void> {
    const count = await this.staffRepo.count();
    if (count > 0) return;

    const [adminRole, staffRole] = await Promise.all([
      this.roleRepo.findOne({ where: { name: 'Admin' } }),
      this.roleRepo.findOne({ where: { name: 'Staff' } }),
    ]);

    if (!adminRole) {
      throw new Error('Missing role: Admin');
    }

    const saltRounds = 10;
    const rawStaffs = [
      {
        full_name: 'Administrators',
        username: 'admin',
        email: 'admin@gmail.com',
        password: 'admin#123',
        roleId: adminRole.id,
        status: StaffStatus.ACTIVE,
      },
      {
        full_name: 'Staff',
        username: 'staff',
        email: 'staff1@gmail.com',
        password: 'staff#123',
        roleId: staffRole?.id ?? adminRole.id,
        status: StaffStatus.ACTIVE,
      },
    ];

    const staffData = await Promise.all(
      rawStaffs.map(async (s) => ({
        full_name: s.full_name,
        username: s.username,
        email: s.email,
        password: await bcrypt.hash(s.password, saltRounds),
        roleId: s.roleId,
        status: s.status,
        token_version: 0,
      })),
    );

    await this.staffRepo.save(this.staffRepo.create(staffData));
  }
}
