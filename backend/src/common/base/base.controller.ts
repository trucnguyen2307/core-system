import { Body, Delete, Get, Param, Post, Put, Query } from '@nestjs/common';
import { BaseService } from './base.service';
import { ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { Permissions } from '../decorators/permission.decorator';

@ApiBearerAuth()
export class BaseController<
  T,
  CreateDto,
  UpdateDto,
  IdType extends string | number = string | number,
> {
  constructor(
    protected readonly service: BaseService<T, IdType>,
    private readonly entityName: string,
  ) {}

  @Get()
  async findAll(@Query('page') page = 1, @Query('limit') limit = 10) {
    return await this.service.paginate({}, page, limit);
  }

  // 'id' can be of type string or number
  @Get(':id')
  @ApiParam({ name: 'id', type: String, description: 'ID của bản ghi' })
  async findOne(@Param('id') id: IdType) {
    return await this.service.findOne({ where: { id } as any });
  }

  @Post()
  async create(@Body() dto: CreateDto) {
    return await this.service.create(dto as any);
  }

  // 'id' can be of type string or number
  @Put(':id')
  async update(@Param('id') id: IdType, @Body() dto: UpdateDto) {
    return await this.service.update(id, dto as any);
  }

  // 'id' can be of type string or number
  @Delete(':id')
  @ApiParam({ name: 'id', type: String })
  async remove(@Param('id') id: IdType) {
    return await this.service.delete(id);
  }
}
