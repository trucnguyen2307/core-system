import { Controller, Delete, Get, Query, Req, SetMetadata, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { Permissions } from 'src/common/decorators/permission.decorator';
import { PermissionGuard } from 'src/common/guard/admin/permission.guard';
import { JwtAdminAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-admin.guard';
import { LibraryService } from './library.service';

@ApiTags('Admin - Library')
@ApiBearerAuth()
@UseGuards(JwtAdminAuthGuard, PermissionGuard)
@SetMetadata('entity', 'LIBRARY')
@Controller('admin/library')
export class LibraryController {
  constructor(private readonly libraryService: LibraryService) {}

  @Get()
  @Permissions('LIST')
  @ApiOperation({ summary: 'List uploaded images' })
  async findAll(@Req() request: Request, @Query() query: any) {
    const protocol = request.protocol;
    const host = request.get('host');
    return this.libraryService.findAll(`${protocol}://${host}`, query);
  }

  @Delete()
  @Permissions('DELETE')
  @ApiOperation({ summary: 'Delete an uploaded image by path' })
  async remove(@Query('path') path: string) {
    return this.libraryService.remove(path);
  }
}
