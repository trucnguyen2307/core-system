import {
  Body,
  Controller,
  Post,
  Req,
  Res,
  BadRequestException,
  Get,
  UseGuards,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { ApiTags, ApiOperation, ApiBody } from '@nestjs/swagger';
import { Public } from 'src/common/decorators/public.decorator';
import { UserLoginDto } from 'src/modules/admin/users/dto/UserLoginDto';
import { UserRegisterDto } from 'src/modules/admin/users/dto/UserRegisterDto';
import { JwtUserAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-client.guard';
import { FileInterceptor } from '@nestjs/platform-express/multer/interceptors/file.interceptor';

@ApiTags('Client Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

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

  /**
   * Register new user account (send OTP)
   */
  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Register new account and send OTP' })
  @ApiBody({ type: UserRegisterDto })
  async register(@Body() dto: UserRegisterDto) {
    return this.authService.register(dto);
  }

  /**
   * Verify OTP code to activate account
   */
  @Public()
  @Post('verify-otp')
  @ApiOperation({ summary: 'Verify OTP code for account activation' })
  async verifyOtp(@Body() body: { email: string; otp: string }) {
    if (!body?.email || !body?.otp) {
      throw new BadRequestException('Email and OTP are required');
    }
    return this.authService.verifyOtp(body.email, body.otp);
  }

  /**
   * Resend OTP code
   */
  @Public()
  @Post('resend-otp')
  @ApiOperation({ summary: 'Resend OTP code to email' })
  async resendOtp(@Body() body: { email: string }) {
    if (!body?.email) {
      throw new BadRequestException('Email is required');
    }
    return this.authService.resendOtp(body.email);
  }
  
  @Get('profile')
  @UseGuards(JwtUserAuthGuard)
  async getProfile(@Req() req) {
    return await this.authService.getProfile(req.user.id);
  }

  @Public()
  @Post('reset-password')
  @ApiOperation({ summary: 'Reset password using new password' })
  async resetPassword(
    @Body() body: { email: string; otp: string; password: string },
  ) {
    if (!body?.email || !body?.otp || !body?.password) {
      throw new BadRequestException(
        'Email, OTP, and new password are required',
      );
    }
    return this.authService.resetPassword(body.email, body.otp, body.password);
  }
  @Post('update-avatar')
  @UseGuards(JwtUserAuthGuard)
  @UseInterceptors(FileInterceptor('avatar')) 
  async updateAvatar(@Req() req, @UploadedFile() file: Express.Multer.File) {
    return await this.authService.updateAvatar(req.user.id, file);
  }


@Post('update-profile')
@UseGuards(JwtUserAuthGuard) 
async updateProfile(@Req() req, @Body() dto: any) {
  // req.user.id lấy từ Token/Cookie sau khi qua Guard
  return await this.authService.updateProfile(req.user.id, dto);
}
@UseGuards(JwtUserAuthGuard)
@Post('request-change-password')
  async requestChangePassword(@Req() req: any, @Body() dto: any) {
    // req.user.id lấy từ JWT Guard nếu Trúc đã gắn Guard cho route này
    return this.authService.requestChangePassword(req.user.id, dto);
  }

@UseGuards(JwtUserAuthGuard)
  @Post('confirm-change-password')
  async confirmChangePassword(@Req() req: any, @Body() dto: any) {
    return this.authService.confirmChangePassword(req.user.id, dto);
  }
}
