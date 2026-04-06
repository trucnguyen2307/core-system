import { Body, Controller, Param, Post, Put } from '@nestjs/common';
import { ApiBody, ApiResponse, ApiTags } from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { CreateStaffDto } from './dto/CreateStaffDto';
import { UpdateStaffDto } from './dto/UpdateStaffDto';
import { Staff } from './staffs.entity';
import { StaffsService } from './staffs.service';
import { Permissions } from 'src/common/decorators/permission.decorator';

@ApiTags('Staffs')
@Controller('/admin/staffs')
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
  @ApiResponse({ status: 201, description: 'Staff created successfully' })
  async create(@Body() dto: CreateStaffDto) {
    return await this.staffsService.createStaff(dto);
  }

  @Permissions('STAFF_UPDATE')
  @Put(':id')
  @ApiBody({ type: UpdateStaffDto })
  @ApiResponse({ status: 200, description: 'Staff updated successfully' })
  async update(@Param('id') id: string, @Body() dto: UpdateStaffDto) {
    return await this.staffsService.update(id, dto);
  }
}
