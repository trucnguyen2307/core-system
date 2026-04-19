import {
  Controller,
  Post,
  Put,
  Body,
  Param,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import { BaseController } from 'src/common/base/base.controller';
import { Permission } from './permissions.entity';
import { CreatePermissionDto } from './dto/CreatePermissionDto';
import { UpdatePermissionDto } from './dto/UpdatePermissionDto';
import { PermissionsService } from './permissions.service';
import { ApiTags, ApiBody, ApiResponse } from '@nestjs/swagger';
import { JwtAdminAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-admin.guard';

@ApiTags('Permissions')
@UseGuards(JwtAdminAuthGuard)
@SetMetadata('entity', 'PERMISSION')
@Controller('admin/permissions')
export class PermissionsController extends BaseController<
  Permission,
  CreatePermissionDto,
  UpdatePermissionDto,
  number
> {
  constructor(private readonly permissionsService: PermissionsService) {
    super(permissionsService, 'PERMISSION');
  }

  @Post()
  @ApiBody({ type: CreatePermissionDto })
  @ApiResponse({
    status: 201,
    description: 'Permission has been successfully created.',
  })
  async create(@Body() createDto: CreatePermissionDto): Promise<Permission> {
    return super.create(createDto);
  }

  @Put(':id')
  @ApiBody({ type: UpdatePermissionDto })
  @ApiResponse({
    status: 200,
    description: 'Permission has been successfully updated.',
  })
  async update(
    @Param('id') id: number,
    @Body() updateDto: UpdatePermissionDto,
  ): Promise<Permission> {
    return super.update(id, updateDto);
  }
}
