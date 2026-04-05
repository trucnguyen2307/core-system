import { Body, Controller, Post } from '@nestjs/common';
import { StaffLoginDto } from '../staffs/dto/StaffLoginDto';
import { AuthService } from './auth.service';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Admin Auth')
@Controller('/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() dto: StaffLoginDto) {
    return this.authService.login(dto);
  }
}
