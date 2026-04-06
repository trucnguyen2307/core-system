import { Body, Controller, Post, Req } from '@nestjs/common';
import { ApiTags, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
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

  @ApiBearerAuth()
  @Post('refresh')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        refreshToken: {
          type: 'string',
          example: 'your_refresh_token_here',
        },
      },
    },
  })
  async refresh(@Body('refreshToken') refreshToken: string) {
    return this.authService.refreshToken(refreshToken);
  }

  @ApiBearerAuth()
  @Post('logout')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        refreshToken: {
          type: 'string',
          example: 'refresh_token',
        },
      },
    },
  })
  async logout(@Body('refreshToken') refreshToken: string) {
    return this.authService.logout(refreshToken);
  }
}
