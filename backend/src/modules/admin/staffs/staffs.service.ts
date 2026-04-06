import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseService } from 'src/common/base/base.service';
import { Staff } from './staffs.entity';
import { User } from 'src/modules/client/users/users.entity';
import { Repository } from 'typeorm';
import { CreateStaffDto } from './dto/CreateStaffDto';
import * as bcrypt from 'bcrypt';
@Injectable()
export class StaffsService extends BaseService<Staff> {
  constructor(
    @InjectRepository(Staff)
    private readonly staffRepository: Repository<Staff>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {
    super(staffRepository);
  }

  async createStaff(data: CreateStaffDto): Promise<Staff> {
    const [existingStaff, existingUser] = await Promise.all([
      this.staffRepository.findOne({ where: { email: data.email } }),
      this.userRepository.findOne({ where: { email: data.email } }),
    ]);

    if (existingStaff || existingUser) {
      throw new BadRequestException('Email đã tồn tại');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const staff = this.staffRepository.create({
      ...data,
      password: hashedPassword,
    });
    return this.staffRepository.save(staff);
  }
}
