import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { AccountStatus } from 'src/common/enums/account-status.enum';
import { AccountType } from 'src/common/enums/account-type.enum';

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

    const rawStaffs: Array<Partial<Staff>> = [
      {
        name: 'Administrators',
        email: 'admin@gmail.com',
        password: 'admin#123',
        role: adminRole,
        type: AccountType.ADMIN,
        status: AccountStatus.ACTIVE,
      },
      {
        name: 'Staff 1',
        email: 'staff1@gmail.com',
        password: 'staff#123',
        role: staffRole ?? adminRole,
        type: AccountType.STAFF,
        status: AccountStatus.ACTIVE,
      },
      {
        name: 'Staff 2',
        email: 'staff2@gmail.com',
        password: 'staff#123',
        role: staffRole ?? adminRole,
        type: AccountType.STAFF,
        status: AccountStatus.BLOCKED,
      },
      {
        name: 'Staff 3',
        email: 'staff3@gmail.com',
        password: 'staff#123',
        role: staffRole ?? adminRole,
        type: AccountType.STAFF,
        status: AccountStatus.ACTIVE,
      },
      {
        name: 'Staff 4',
        email: 'staff4@gmail.com',
        password: 'staff#123',
        role: staffRole ?? adminRole,
        type: AccountType.STAFF,
        status: AccountStatus.BLOCKED,
      },
      {
        name: 'Staff 5',
        email: 'staff5@gmail.com',
        password: 'staff#123',
        role: staffRole ?? adminRole,
        type: AccountType.STAFF,
        status: AccountStatus.ACTIVE,
      },
      {
        name: 'Staff 6',
        email: 'staff6@gmail.com',
        password: 'staff#123',
        role: staffRole ?? adminRole,
        type: AccountType.STAFF,
        status: AccountStatus.BLOCKED,
      },
      {
        name: 'Staff 7',
        email: 'staff7@gmail.com',
        password: 'staff#123',
        role: staffRole ?? adminRole,
        type: AccountType.STAFF,
        status: AccountStatus.ACTIVE,
      },
      {
        name: 'Staff 8',
        email: 'staff8@gmail.com',
        password: 'staff#123',
        role: staffRole ?? adminRole,
        type: AccountType.STAFF,
        status: AccountStatus.ACTIVE,
      },
      {
        name: 'Staff 9',
        email: 'staff9@gmail.com',
        password: 'staff#123',
        role: staffRole ?? adminRole,
        type: AccountType.STAFF,
        status: AccountStatus.BLOCKED,
      },
      {
        name: 'Staff 10',
        email: 'staff10@gmail.com',
        password: 'staff#123',
        role: staffRole ?? adminRole,
        type: AccountType.STAFF,
        status: AccountStatus.ACTIVE,
      },
      {
        name: 'Manager 1',
        email: 'manager1@gmail.com',
        password: 'manager#123',
        role: adminRole,
        type: AccountType.ADMIN,
        status: AccountStatus.ACTIVE,
      },
      {
        name: 'Manager 2',
        email: 'manager2@gmail.com',
        password: 'manager#123',
        role: adminRole,
        type: AccountType.ADMIN,
        status: AccountStatus.BLOCKED,
      },
      {
        name: 'Support 1',
        email: 'support1@gmail.com',
        password: 'support#123',
        role: staffRole ?? adminRole,
        type: AccountType.STAFF,
        status: AccountStatus.ACTIVE,
      },
      {
        name: 'Support 2',
        email: 'support2@gmail.com',
        password: 'support#123',
        role: staffRole ?? adminRole,
        type: AccountType.STAFF,
        status: AccountStatus.ACTIVE,
      },
      {
        name: 'Support 3',
        email: 'support3@gmail.com',
        password: 'support#123',
        role: staffRole ?? adminRole,
        type: AccountType.STAFF,
        status: AccountStatus.BLOCKED,
      },
      {
        name: 'Operator 1',
        email: 'operator1@gmail.com',
        password: 'operator#123',
        role: staffRole ?? adminRole,
        type: AccountType.STAFF,
        status: AccountStatus.ACTIVE,
      },
      {
        name: 'Operator 2',
        email: 'operator2@gmail.com',
        password: 'operator#123',
        role: staffRole ?? adminRole,
        type: AccountType.STAFF,
        status: AccountStatus.PENDING,
      },
      {
        name: 'Operator 3',
        email: 'operator3@gmail.com',
        password: 'operator#123',
        role: staffRole ?? adminRole,
        type: AccountType.STAFF,
        status: AccountStatus.ACTIVE,
      },
      {
        name: 'Operator 4',
        email: 'operator4@gmail.com',
        password: 'operator#123',
        role: staffRole ?? adminRole,
        type: AccountType.STAFF,
        status: AccountStatus.ACTIVE,
      },
    ];

    const staffData: Partial<Staff>[] = await Promise.all(
      rawStaffs.map(async (s) => ({
        ...s,
        password: await bcrypt.hash(s.password, saltRounds),
      })),
    );

    await this.staffRepo.save(this.staffRepo.create(staffData));
  }
}
