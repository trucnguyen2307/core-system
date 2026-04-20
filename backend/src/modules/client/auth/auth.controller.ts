import { Body, Controller, Post, Req, Res, Get } from '@nestjs/common';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { Public } from 'src/common/decorators/public.decorator';
import { UserLoginDto } from 'src/modules/admin/users/dto/UserLoginDto';

@ApiTags('Client Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Handle customer registration
   */
  // @Public()
  // @Post('register')
  // @ApiOperation({ summary: 'Register new account' })
  // async register(@Body() dto: UserRegisterDto) {
  //   return await this.authService.register(dto);
  // }

  /**
   * Handle customer login and set cookies
   */
  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Login with email and password' })
  async login(
    @Body() dto: UserLoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return await this.authService.login(dto, req, res);
  }

  /**
   * Renew access token using refresh cookie
   */
  @Public()
  @Post('refresh-token')
  @ApiOperation({ summary: 'Refresh session tokens' })
  async refreshToken(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return await this.authService.refreshToken(req, res);
  }

  /**
   * Clear session and revoke refresh token
   */
  @Post('logout')
  @ApiOperation({ summary: 'Logout and clear cookies' })
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return await this.authService.logout(req, res);
  }

  /**
   * Request password reset instructions
   */
  @Public()
  @Post('forgot-password')
  @ApiOperation({ summary: 'Request password reset' })
  async forgotPassword(@Body('email') email: string) {
    return await this.authService.forgotPassword(email);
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
