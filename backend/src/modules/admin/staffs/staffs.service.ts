import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseService } from 'src/common/base/base.service';
import { StaffStatus } from 'src/common/enums/staff-status.enum';
import { Repository } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { Staff } from './staffs.entity';

@Injectable()
export class StaffsService extends BaseService<Staff> {
  constructor(
    @InjectRepository(Staff)
    private readonly staffRepository: Repository<Staff>,
    private readonly authService: AuthService,
  ) {
    super(staffRepository);
  }

  async login(staff: Staff) {
    if (staff.status !== StaffStatus.ACTIVE) {
      throw new Error('Staff is not active');
    }

    const payload = {
      sub: staff.id,
      email: staff.email,
      role: staff.role.name,
      permissions: staff.role.permissions.map((permission) => ({
        url: permission.url,
        method: permission.method,
      })),
    };

    return this.authService.createToken(payload);
  }
}
