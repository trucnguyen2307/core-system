import { Body, Controller, Post, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { StaffLoginDto } from '../staffs/dto/StaffLoginDto';
import { AuthService } from './auth.service';
import { Public } from 'src/common/decorators/public.decorator';

@ApiTags('Admin Auth')
@Controller('/admin/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  async login(@Body() dto: StaffLoginDto, @Req() req: Request) {
    return this.authService.login(dto, req);
  }
}
