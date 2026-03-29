import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Staff } from 'src/modules/staffs/staffs.entity';
import { Role } from 'src/modules/roles/roles.entity';

@Injectable()
export class StaffSeeder {
  constructor(
    @InjectRepository(Staff)
    private readonly staffRepo: Repository<Staff>,
    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,
  ) {}

  async run() {
    const count = await this.staffRepo.count();
    if (count > 0) return;

    const adminRole = await this.roleRepo.findOne({ where: { name: 'Admin' } });
    if (!adminRole) {
      console.error('RoleSeeder must be run before StaffSeeder');
      return;
    }

    const saltRounds = 10;
    const rawStaffs = [
      {
        name: 'Administrators',
        username: 'admin',
        email: 'admin@gmail.com',
        pass: 'admin#123',
      },
      {
        name: 'Staff',
        username: 'staff',
        email: 'staff1@gmail.com',
        pass: 'staff#123',
      },
    ];

    const staffData = await Promise.all(
      rawStaffs.map(async (s) => ({
        full_name: s.name,
        username: s.username,
        email: s.email,
        password: await bcrypt.hash(s.pass, saltRounds),
        roleId: adminRole.id,
        is_blocked: false,
        token_version: 0,
      })),
    );

    await this.staffRepo.save(this.staffRepo.create(staffData));
    console.log('Seeding staffs completed');
  }
}
