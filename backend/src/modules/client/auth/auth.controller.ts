import { Body, Controller, Post, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { ApiBody, ApiTags } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { UserLoginDto } from 'src/modules/admin/users/dto/UserLoginDto';
import { Public } from 'src/common/decorators/public.decorator';

@ApiTags('Client Auth')
@Controller('/')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  async login(
    @Body() body: UserLoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return await this.authService.login(body.email, body.password, req, res);
  }

  @Public()
  @Post('register')
  async register(
    @Body() body: any, 
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return await this.authService.register(body, req, res);
  }
}
