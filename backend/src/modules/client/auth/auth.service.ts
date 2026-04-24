import {
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Request, Response } from 'express';
import { Repository } from 'typeorm';
import { UAParser } from 'ua-parser-js';
import * as bcrypt from 'bcrypt';
import { JwtConfig } from 'src/config/jwt.config';
import { User } from 'src/modules/admin/users/user.entity';
import { UserRefreshToken } from 'src/modules/admin/refresh-token/user_refresh-token.entity';
import { UserLoginDto } from 'src/modules/admin/users/dto/UserLoginDto';
import { UserRegisterDto } from 'src/modules/admin/users/dto/UserRegisterDto';
import { Staff } from 'src/modules/admin/staffs/staffs.entity';
import { AccountStatus } from 'src/common/enums/account-status.enum';
import { MailService } from 'src/modules/admin/mail/mail.service';
import { UploadImageService } from 'src/modules/upload-image/upload-image.service';
@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(UserRefreshToken)
    private readonly refreshTokenRepo: Repository<UserRefreshToken>,
    @InjectRepository(Staff)
    private readonly staffRepository: Repository<Staff>,
    private readonly mailService: MailService,
    private readonly uploadImageService: UploadImageService,
  ) {}

  /**
   * Helper to convert string time format to milliseconds
   */
  private parseExpiresIn(expiresIn: string): number {
    const match = expiresIn.match(/^(\d+)([smhd])$/);
    if (!match) return 7 * 24 * 60 * 60 * 1000;

    const value = parseInt(match[1], 10);
    const unit = match[2];

    const map: Record<string, number> = {
      s: 1000,
      m: 60 * 1000,
      h: 60 * 60 * 1000,
      d: 24 * 60 * 60 * 1000,
    };

    return value * map[unit];
  }

  /**
   * Default cookie configuration
   */
  private getCookieOptions(maxAge: number) {
    return {
      httpOnly: true,
      secure: false, // Set to true in production with HTTPS
      sameSite: 'lax' as const,
      maxAge,
    };
  }

  /**
   * Construct standard JWT payload for User
   */
  private buildPayload(user: User) {
    return {
      id: user.id,
      email: user.email,
      name: user.fullName,
      avatar: user.avatar,
      type: 'USER',
      status: user.status,
      phone: user.phone,
    };
  }

  /**
   * Sign Access and Refresh tokens
   */
  private async generateTokens(payload: any) {
    const jwt = this.configService.getOrThrow<JwtConfig>('jwt');

    const accessToken = await this.jwtService.signAsync(payload, {
      secret: jwt.accessTokenSecret,
      expiresIn: jwt.accessTokenExpiresIn,
    } as JwtSignOptions);

    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: jwt.refreshTokenSecret,
      expiresIn: jwt.refreshTokenExpiresIn,
    } as JwtSignOptions);

    return { accessToken, refreshToken };
  }
  async register(dto: UserRegisterDto) {
  const existingUser = await this.userRepository.findOne({
    where: { email: dto.email },
  });

  if (existingUser) {
    throw new BadRequestException('Email already exists in customer system');
  }

  const existingStaff = await this.staffRepository.findOne({
    where: { email: dto.email },
  });

  if (existingStaff) {
    throw new BadRequestException('Email belongs to staff account');
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const otpExpires = new Date(Date.now() + 1 * 60 * 1000);

  const hashedPassword = await bcrypt.hash(dto.password, 10);

  const user = this.userRepository.create({
    ...dto,
    password: hashedPassword,
    status: AccountStatus.INACTIVE,
    otp,
    otpExpires,
  });

  await this.userRepository.save(user);

  try {
    await this.mailService.sendOtpEmail(user.email, otp);
  } catch (error) {
    console.error('Failed to send registration OTP email:', error);
  }

  return { message: 'OTP has been sent to your email address' };
}

async verifyOtp(email: string, otp: string) {
  const user = await this.userRepository.findOne({ where: { email } });

  if (!user) throw new BadRequestException('User not found');

  // If already active, don't throw an error, just tell them they're good to go
  if (user.status === AccountStatus.ACTIVE) {
    return { message: 'Account is already activated. Please login.' };
  }

  if (user.otp !== otp) throw new BadRequestException('Invalid OTP code');
  if (user.otpExpires < new Date()) throw new BadRequestException('OTP has expired');

  user.status = AccountStatus.ACTIVE;
  user.emailVerifiedAt = new Date();
  user.otp = null;
  user.otpExpires = null;

  await this.userRepository.save(user);

  return { message: 'Account activated successfully. You can now login.' };
}

async login(dto: UserLoginDto, req: Request, res: Response) {
  try {
    const userAgent = req.headers['user-agent'] || '';
    const ip = req.ip;
    const parser = new UAParser(userAgent);
    const ua = parser.getResult();

    const user = await this.userRepository.findOne({
      where: { email: dto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (user.status === AccountStatus.INACTIVE) {
      throw new UnauthorizedException(
        'Account not activated. Please verify OTP first.',
      );
    }

    const isMatch = await bcrypt.compare(dto.password, user.password);

    if (!isMatch) {
      throw new UnauthorizedException('Invalid email or password');
    }

    user.lastLoginAt = new Date();
    await this.userRepository.save(user);

    const payload = this.buildPayload(user);
    const { accessToken, refreshToken } =
      await this.generateTokens(payload);

    const jwt = this.configService.getOrThrow<JwtConfig>('jwt');
    const accessMaxAge = this.parseExpiresIn(jwt.accessTokenExpiresIn);
    const refreshMaxAge = this.parseExpiresIn(jwt.refreshTokenExpiresIn);

    await this.refreshTokenRepo.save({
      userId: user.id,
      tokenHash: await bcrypt.hash(refreshToken, 10),
      expiresAt: new Date(Date.now() + refreshMaxAge),
      ipAddress: ip,
      userAgent,
      device: ua.device.type || 'desktop',
      browser: ua.browser.name,
      os: ua.os.name,
    });

    res.cookie(
      'user_access_token',
      accessToken,
      this.getCookieOptions(accessMaxAge),
    );

    res.cookie(
      'user_refresh_token',
      refreshToken,
      this.getCookieOptions(refreshMaxAge),
    );

    return { user: payload };
  } catch (error) {
    throw error instanceof UnauthorizedException
      ? error
      : new InternalServerErrorException('Login failed');
  }
}
 /**
   * Renew access token and rotate refresh token
   */
async refreshToken(req: Request, res: Response) {
  const oldRefreshToken = req.cookies?.user_refresh_token;

  if (!oldRefreshToken) {
    throw new UnauthorizedException('Session not found');
  }

  try {
    const jwt = this.configService.getOrThrow<JwtConfig>('jwt');

    const payload = await this.jwtService.verifyAsync(oldRefreshToken, {
      secret: jwt.refreshTokenSecret,
    });

    const storedTokens = await this.refreshTokenRepo.find({
      where: { userId: payload.id },
    });

    let currentToken = null;

    for (const t of storedTokens) {
      const isMatch = await bcrypt.compare(oldRefreshToken, t.tokenHash);
      if (isMatch) {
        currentToken = t;
        break;
      }
    }

    if (
      !currentToken ||
      currentToken.isRevoked ||
      currentToken.expiresAt < new Date()
    ) {
      throw new UnauthorizedException('Invalid or expired session');
    }

    const user = await this.userRepository.findOne({
      where: { id: payload.id },
    });

    if (!user || user.status !== AccountStatus.ACTIVE) {
      throw new UnauthorizedException('User is inactive or not found');
    }

    const newPayload = this.buildPayload(user);
    const { accessToken, refreshToken: newRefreshToken } =
      await this.generateTokens(newPayload);

    currentToken.tokenHash = await bcrypt.hash(newRefreshToken, 10);
    currentToken.expiresAt = new Date(
      Date.now() + this.parseExpiresIn(jwt.refreshTokenExpiresIn),
    );

    currentToken.isRevoked = false;

    await this.refreshTokenRepo.save(currentToken);

    const accessMaxAge = this.parseExpiresIn(jwt.accessTokenExpiresIn);
    const refreshMaxAge = this.parseExpiresIn(jwt.refreshTokenExpiresIn);

    res.cookie(
      'user_access_token',
      accessToken,
      this.getCookieOptions(accessMaxAge),
    );

    res.cookie(
      'user_refresh_token',
      newRefreshToken,
      this.getCookieOptions(refreshMaxAge),
    );

    return { message: 'Token refreshed successfully' };
  } catch (err) {
    res.clearCookie('user_access_token');
    res.clearCookie('user_refresh_token');

    if (err instanceof UnauthorizedException) throw err;
    throw new UnauthorizedException('Session expired');
  }
}

async logout(req: Request, res: Response) {
  const refreshToken = req.cookies?.user_refresh_token;

  if (refreshToken) {
    const tokens = await this.refreshTokenRepo.find();

    for (const t of tokens) {
      const isMatch = await bcrypt.compare(refreshToken, t.tokenHash);

      if (isMatch && !t.isRevoked) {
        t.isRevoked = true;
        await this.refreshTokenRepo.save(t);
        break;
      }
    }
  }

  res.clearCookie('user_access_token');
  res.clearCookie('user_refresh_token');

  return { message: 'Logged out successfully' };
}

async forgotPassword(email: string) {
  const user = await this.userRepository.findOne({
    where: { email },
  });

  if (!user) throw new BadRequestException('User not found');
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  user.otp = otp;
  user.otpExpires = new Date(Date.now() + 1 * 60 * 1000);
  await this.userRepository.save(user);
  await this.mailService.sendOtpEmail(user.email, otp);

  return {
    message: 'Password reset instructions sent to email',
  };
}

async resendOtp(email: string) {
  const user = await this.userRepository.findOne({
    where: { email },
  });

  if (!user) {
    throw new BadRequestException('User not found');
  }

  // if (user.status === AccountStatus.ACTIVE) {
  //   throw new BadRequestException('Account already activated');
  // }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  user.otp = otp;
  user.otpExpires = new Date(Date.now() + 1 * 60 * 1000);

  await this.userRepository.save(user);

  try {
    await this.mailService.sendOtpEmail(user.email, otp);
  } catch (error) {
    console.error('Failed to resend OTP email:', error);
    throw new InternalServerErrorException(
      'Unable to send email. Please try again later',
    );
  }

  return { message: 'New OTP has been sent to your email' };
}
  async resetPassword(email: string, otp: string, password: string) {
    const user = await this.userRepository.findOne({ where: { email } });
    
    if (!user) {
      throw new BadRequestException('User not found');
    }

    // MANDATORY: Check OTP validity before allowing password change
    if (user.otp !== otp || user.otpExpires < new Date()) {
      throw new BadRequestException('Invalid or expired verification code');
    }

    const salt = await bcrypt.genSalt();
    user.password = await bcrypt.hash(password, salt);
    
    // Clear OTP fields after successful reset
    user.otp = null;
    user.otpExpires = null;
    
    await this.userRepository.save(user);
    
    return { message: 'Password reset successfully' };
  }

  async getProfile(userId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      select: ['id', 'fullName', 'email', 'phone', 'address', 'avatar', 'status']
    });
    if (!user) throw new BadRequestException('The user does not exist.');
    return user;
  }async updateAvatar(userId: string, file: Express.Multer.File) {
  
    const avatarPath = await this.uploadImageService.upload(file, 'avatars');

    await this.userRepository.update(userId, { avatar: avatarPath });

    const updatedUser = await this.userRepository.findOne({ where: { id: userId } });

    return {
      message: 'Cập nhật ảnh đại diện thành công',
      user: updatedUser
    };
  }async updateProfile(userId: string, dto: any) {

  await this.userRepository.update(userId, {
    fullName: dto.fullName,
    phone: dto.phone,
    address: dto.address
  });

  const updatedUser = await this.userRepository.findOne({
    where: { id: userId },
    select: ['id', 'fullName', 'email', 'phone', 'address', 'avatar', 'status',]
  });

  return {
    message: 'Cập nhật thông tin thành công',
    user: updatedUser
  };
}

async requestChangePassword(userId: string, dto: any) {
  const { currentPassword } = dto;
  

  const user = await this.userRepository.findOne({ 
    where: { id: userId }, 
    select: ['id', 'password', 'email'] 
  });

  if (!user) throw new BadRequestException('Người dùng không tồn tại');

 
  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) {
    throw new BadRequestException('Mật khẩu hiện tại không chính xác');
  }


  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const otpExpires = new Date(Date.now() + 5 * 60 * 1000); 

  user.otp = otp;
  user.otpExpires = otpExpires;
  await this.userRepository.save(user);


  await this.mailService.sendOtpEmail(user.email, otp);

  return { message: 'Mã xác thực đã được gửi qua Email' };
}

async confirmChangePassword(userId: string, dto: any) {
  const { otp, newPassword } = dto;
  const user = await this.userRepository.findOne({ where: { id: userId } });

  if (!user || user.otp !== otp || user.otpExpires < new Date()) {
    throw new BadRequestException('Mã OTP không đúng hoặc đã hết hạn');
  }
  const salt = await bcrypt.genSalt(10);
  user.password = await bcrypt.hash(newPassword, salt);

  user.otp = null;
  user.otpExpires = null;
  
  await this.userRepository.save(user);

  return { message: 'Đổi mật khẩu thành công' };
}
}