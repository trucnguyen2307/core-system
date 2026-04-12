
import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseService } from 'src/common/base/base.service';
import { Staff } from './staffs.entity';
import { User } from 'src/modules/client/users/users.entity';
import { Not, Repository } from 'typeorm';
import { CreateStaffDto } from './dto/CreateStaffDto';
import { UpdateStaffDto } from './dto/UpdateStaffDto';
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

  async update(id: string, data: UpdateStaffDto): Promise<Staff> {
    if (data.email) {
      const [existingStaff, existingUser] = await Promise.all([
        this.staffRepository.findOne({ where: { email: data.email, id: Not(id) } }),
        this.userRepository.findOne({ where: { email: data.email } }),
      ]);

      if (existingStaff || existingUser) {
        throw new BadRequestException('Email đã tồn tại');
      }
    }

    const updateData: any = { ...data };
    const nextRoleId = data.role_id ?? data.roleId;
    if (nextRoleId !== undefined) {
      updateData.role_id = nextRoleId;
      delete updateData.roleId;
    }

    if (data.password) {
      updateData.password = await bcrypt.hash(data.password, 10);
    }

    return super.update(id, updateData);
  }
}
