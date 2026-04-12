import {
  Body,
  Controller,
  Param,
  Post,
  Put,
  Get,
  UseGuards,
  Query,
  SetMetadata,
} from '@nestjs/common';
import { ApiBody, ApiResponse, ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { CreateStaffDto } from './dto/CreateStaffDto';
import { UpdateStaffDto } from './dto/UpdateStaffDto';
import { Staff } from './staffs.entity';
import { StaffsService } from './staffs.service';
import { Permissions } from 'src/common/decorators/permission.decorator';
import { JwtAuthGuard } from 'src/common/guard/jwt-auth.guard';
import type { FindManyOptions, FindOneOptions } from 'typeorm';

@ApiTags('Staffs')
@ApiBearerAuth()
@SetMetadata('entity', 'STAFF')
@Controller('/admin/staffs')
export class StaffsController extends BaseController<
  Staff,
  CreateStaffDto,
  UpdateStaffDto,
  string
> {
  constructor(private readonly staffsService: StaffsService) {
    super(staffsService, 'STAFF');
  }

  protected override getFindAllOptions(): FindManyOptions<Staff> {
    return { relations: { role: true } };
  }

  protected override getFindOneOptions(id: string): FindOneOptions<Staff> {
    return { where: { id } as any, relations: { role: true } };
  }

  @Post()
  @ApiBody({ type: CreateStaffDto })
  async create(@Body() dto: CreateStaffDto) {
    return await this.staffsService.createStaff(dto);
  }

  @Put(':id')
  @ApiBody({ type: UpdateStaffDto })
  async update(@Param('id') id: string, @Body() dto: UpdateStaffDto) {
    return await this.staffsService.update(id, dto);
  }
}
