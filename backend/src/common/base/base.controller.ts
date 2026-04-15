import { Body, Delete, Get, Param, Post, Put, Query } from '@nestjs/common';
import { BaseService } from './base.service';
import { ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { Permissions } from '../decorators/permission.decorator';
import type { FindManyOptions, FindOneOptions } from 'typeorm';

@ApiBearerAuth()
export class BaseController<
  T,
  CreateDto,
  UpdateDto,
  IdType extends string | number = string | number,
> {
  delete(id: number) {
    throw new Error('Method not implemented.');
  }
  constructor(
    protected readonly service: BaseService<T, IdType>,
    private readonly entityName: string,
  ) {}

  protected getFindAllOptions(): FindManyOptions<T> {
    return {};
  }

  protected getFindOneOptions(id: IdType): FindOneOptions<T> {
    return { where: { id } as any };
  }

  @Get()
  async findAll(@Query('page') page = 1, @Query('limit') limit = 10) {
    return await this.service.paginate(this.getFindAllOptions(), page, limit);
  }

  // 'id' can be of type string or number
  @Get(':id')
  @ApiParam({ name: 'id', type: String, description: 'ID của bản ghi' })
  async findOne(@Param('id') id: IdType) {
    return await this.service.findOne(this.getFindOneOptions(id));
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
