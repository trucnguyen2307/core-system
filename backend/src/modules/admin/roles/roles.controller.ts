import { Controller } from '@nestjs/common';
import { BaseController } from 'src/common/base/base.controller';
import { Role } from './roles.entity';
import { CreateRoleDto } from './dto/CreateRoleDto';
import { UpdateRoleDto } from './dto/UpdateRoleDto';
import { RolesService } from './roles.service';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Roles')
@Controller('roles')
export class RolesController extends BaseController<
  Role,
  CreateRoleDto,
  UpdateRoleDto,
  number
> {
  constructor(private readonly rolesService: RolesService) {
    super(rolesService, 'Role');
  }
}
