import { Body, Controller, Param, Post, Put, Get, UseGuards } from '@nestjs/common';
import { ApiBody, ApiResponse, ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { CreateStaffDto } from './dto/CreateStaffDto';
import { UpdateStaffDto } from './dto/UpdateStaffDto';
import { Staff } from './staffs.entity';
import { StaffsService } from './staffs.service';
import { Permissions } from 'src/common/decorators/permission.decorator';
import { JwtAuthGuard } from 'src/common/guard/jwt-auth.guard';

@ApiTags('Staffs')
@ApiBearerAuth()
@Controller('/admin/staffs')
@UseGuards(JwtAuthGuard)
export class StaffsController extends BaseController<
  Staff,
  CreateStaffDto,
  UpdateStaffDto,
  string
> {
  constructor(private readonly staffsService: StaffsService) {
    super(staffsService, 'Staff');
  }

  @Permissions('STAFF_CREATE')
  @Post()
  @ApiBody({ type: CreateStaffDto })
  async create(@Body() dto: CreateStaffDto) {
    return await this.staffsService.createStaff(dto);
  }

  @Permissions('STAFF_UPDATE')
  @Put(':id')
  @ApiBody({ type: UpdateStaffDto })
  async update(@Param('id') id: string, @Body() dto: UpdateStaffDto) {
    return await this.staffsService.update(id, dto);
  }
}