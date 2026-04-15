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
  Patch,
  Req,
  Delete,
} from '@nestjs/common';
import {
  ApiBody,
  ApiResponse,
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
} from '@nestjs/swagger';
import { BaseController } from 'src/common/base/base.controller';
import { CreateStaffDto } from './dto/CreateStaffDto';
import { UpdateStaffDto } from './dto/UpdateStaffDto';
import { Staff } from './staffs.entity';
import { StaffsService } from './staffs.service';
import { Permissions } from 'src/common/decorators/permission.decorator';
import { JwtAuthGuard } from 'src/common/guard/jwt-auth.guard';
import type { FindManyOptions, FindOneOptions } from 'typeorm';
import { AccountStatus } from 'src/common/enums/account-status.enum';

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

  protected override getSearchFields(): (keyof Staff)[] {
    return ['name', 'email'];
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
  override async update(
    @Param('id') id: string,
    @Body() dto: UpdateStaffDto,
    @Req() req?: any,
  ) {
    const actorId = req?.user?.id;

    return await this.staffsService.updateStaff(id, dto, actorId);
  }

  // @Delete(':id')
  // async delete(@Param('id') id: string, @Req() req?: any) {
  //   const actorId = req?.user?.id;

  //   return await this.staffsService.delete(id, actorId);
  // }

  @Patch('block/:id')
  @Permissions('STAFF_BLOCK')
  @ApiOperation({ summary: 'Block staff' })
  async block(@Param('id') id: string, @Req() req?: any) {
    const actorId = req?.user?.id;

    return await this.staffsService.toggleStatus(id, actorId);
  }
}
