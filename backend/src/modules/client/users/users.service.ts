import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from 'src/common/base/base.service';
import { User } from './users.entity';

@Injectable()
export class UsersService extends BaseService<User, string> {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {
    // Truyền repository của User lên cho BaseService xử lý các hàm CRUD dùng chung
    super(userRepository);
  }

  // Sếp có thể viết thêm các hàm đặc thù của User ở đây sau này
  // Ví dụ: findByEmail, blockUser, resetPassword...
}
