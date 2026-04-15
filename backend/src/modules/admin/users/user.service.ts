import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseService } from 'src/common/base/base.service';
import { Not, Repository } from 'typeorm';
import { User } from './user.entity';
import { AccountStatus } from 'src/common/enums/account-status.enum';
import { CreateUserDto } from './dto/CreateUserDto';
import * as bcrypt from 'bcrypt';
import { Staff } from '../staffs/staffs.entity';
import { UpdateUserDto } from './dto/UpdateUserDto';
import { isAdmin } from 'src/common/helpers/isAdmin.helper';

@Injectable()
export class UsersService extends BaseService<User> {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(Staff)
    private readonly staffRepository: Repository<Staff>,
  ) {
    super(userRepository);
  }

  async toggleStatus(id: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } as any });

    if (!user) {
      throw new NotFoundException(`User not found`);
    }

    user.status =
      user.status === AccountStatus.ACTIVE
        ? AccountStatus.BLOCKED
        : AccountStatus.ACTIVE;

    return await this.userRepository.save(user);
  }

  async createUser(data: CreateUserDto): Promise<User> {
    const [existingStaff, existingUser] = await Promise.all([
      this.staffRepository.findOne({ where: { email: data.email } }),
      this.userRepository.findOne({ where: { email: data.email } }),
    ]);

    if (existingStaff || existingUser) {
      throw new BadRequestException('Email already exists');
    }

    if (!data.confirmPassword) {
      throw new BadRequestException('Confirm password is required');
    }

    if (data.password !== data.confirmPassword) {
      throw new BadRequestException('Password confirmation does not match');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = this.userRepository.create({
      ...data,
      password: hashedPassword,
    });

    return await this.userRepository.save(user);
  }
  async updateUser(
    id: string,
    data: UpdateUserDto,
    actorId?: string,
  ): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (data.email) {
      const [existingStaff, existingUser] = await Promise.all([
        this.staffRepository.findOne({
          where: { email: data.email, id: Not(id) },
        }),
        this.userRepository.findOne({
          where: { email: data.email, id: Not(id) },
        }),
      ]);

      if (existingStaff || existingUser) {
        throw new BadRequestException('Email already exists');
      }
    }

    const updateData: any = { ...data };

    if (data.password) {
      if (!data.confirmPassword) {
        throw new BadRequestException('Confirm password is required');
      }

      if (data.password !== data.confirmPassword) {
        throw new BadRequestException('Password confirmation does not match');
      }

      let isAdminUser = false;

      if (actorId) {
        isAdminUser = await isAdmin(this.staffRepository, actorId);
      }

      if (!isAdminUser) {
        if (!data.currentPassword) {
          throw new BadRequestException('Current password is required');
        }

        const isMatch = await bcrypt.compare(
          data.currentPassword,
          user.password,
        );

        if (!isMatch) {
          throw new BadRequestException('Current password is incorrect');
        }
      }

      updateData.password = await bcrypt.hash(data.password, 10);
    }

    delete updateData.currentPassword;
    delete updateData.confirmPassword;

    return await super.update(id, updateData);
  }
}
