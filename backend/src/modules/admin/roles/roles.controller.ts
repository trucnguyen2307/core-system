import { Controller, SetMetadata } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { CreateRoleDto } from './dto/CreateRoleDto';
import { UpdateRoleDto } from './dto/UpdateRoleDto';
import { Role } from './roles.entity';
import { RolesService } from './roles.service';
import type { FindManyOptions, FindOneOptions } from 'typeorm';

@ApiTags('Roles')
@SetMetadata('entity', 'ROLE')
@Controller('admin/roles')
export class RolesController extends BaseController<
  Role,
  CreateRoleDto,
  UpdateRoleDto,
  number
> {
  constructor(private readonly rolesService: RolesService) {
    super(rolesService, 'ROLE');
  }

  protected override getFindAllOptions(): FindManyOptions<Role> {
    return { relations: { permissions: true } };
  }

  protected override getFindOneOptions(id: number): FindOneOptions<Role> {
    return { where: { id } as any, relations: { permissions: true } };
  }
}
