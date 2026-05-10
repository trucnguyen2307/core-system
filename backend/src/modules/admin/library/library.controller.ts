import { Controller, Delete, Get, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { JwtAdminAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-admin.guard';
import { LibraryService } from './library.service';

@ApiTags('Admin - Library')
@ApiBearerAuth()
@UseGuards(JwtAdminAuthGuard)
@Controller('admin/library')
export class LibraryController {
  constructor(private readonly libraryService: LibraryService) {}

  @Get()
  @ApiOperation({ summary: 'List uploaded images' })
  async findAll(@Req() request: Request, @Query() query: any) {
    const protocol = request.protocol;
    const host = request.get('host');
    return this.libraryService.findAll(`${protocol}://${host}`, query);
  }

  @Delete()
  @ApiOperation({ summary: 'Delete an uploaded image by path' })
  async remove(@Query('path') path: string) {
    return this.libraryService.remove(path);
  }
}
