// src/modules/admin/users/users.controller.ts
import { Controller, SetMetadata } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { User } from './users.entity';
import { UsersService } from './users.service';

@ApiTags('Users')
@ApiBearerAuth()
@SetMetadata('entity', 'USER')
@Controller('/admin/users')
export class UsersController extends BaseController<User, any, any, string> {
  constructor(private readonly usersService: UsersService) {
    super(usersService, 'User');
  }
}
