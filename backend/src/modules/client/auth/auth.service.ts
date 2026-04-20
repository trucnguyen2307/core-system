import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Request, Response } from 'express';
import { JwtConfig } from 'src/config/jwt.config';
import { UserRefreshToken } from 'src/modules/admin/refresh-token/user_refresh-token.entity';
import { Staff } from 'src/modules/admin/staffs/staffs.entity';
import { User } from 'src/modules/admin/users/user.entity';
import { Repository } from 'typeorm';
import { UAParser } from 'ua-parser-js';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(Staff)
    private readonly staffRepository: Repository<Staff>,
  ) {}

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

  private getCookieOptions(maxAge: number) {
    return {
      httpOnly: true,
      secure: false,
      sameSite: 'lax' as const,
      maxAge,
    };
  }

  // Generate tokens from payload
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
  private async handleAuthSuccess(user: User, req: Request, res: Response) {
    const payload = {
      id: user.id,
      email: user.email,
      type: 'USER',
    };

    const { accessToken, refreshToken } = await this.generateTokens(payload);
    const parser = new UAParser(req.headers['user-agent']);
    const ua = parser.getResult();
    const tokenHash = crypto
      .createHash('sha256')
      .update(refreshToken)
      .digest('hex');

    const jwt = this.configService.getOrThrow<JwtConfig>('jwt');
    const expiresInMs = this.parseExpiresIn(jwt.refreshTokenExpiresIn);

    const refreshTokenEntity = this.userRepository.manager.create(
      UserRefreshToken,
      {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + expiresInMs),
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        device: ua.device.type || 'desktop',
        browser: ua.browser.name,
        os: ua.os.name,
      },
    );

    await this.userRepository.manager.save(refreshTokenEntity);

    res.cookie(
      'user_access_token',
      accessToken,
      this.getCookieOptions(this.parseExpiresIn(jwt.accessTokenExpiresIn)),
    );

    res.cookie(
      'user_refresh_token',
      refreshToken,
      this.getCookieOptions(expiresInMs),
    );

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        avatar: user.avatar,
      },
    };
  }

  // ================= PUBLIC METHODS =================

 
  async login(email: string, password: string, req: Request, res: Response) {
    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      throw new UnauthorizedException('Tài khoản không tồn tại');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Mật khẩu không chính xác');
    }

    await this.userRepository.update(user.id, { lastLoginAt: new Date() });

    return this.handleAuthSuccess(user, req, res);
  }


async register(userData: any, req: Request, res: Response) {
  const { email, password, fullName, phone, address } = userData;

  const existingUser = await this.userRepository.findOne({ where: { email } });
  if (existingUser) {
    throw new BadRequestException('Email này đã được sử dụng');
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const newUser = this.userRepository.create({
    email,
    password: hashedPassword,
    fullName: fullName || email.split('@')[0], 
    phone: phone,
    address: address,
    status: 'ACTIVE' as any,
  });

  const savedUser = await this.userRepository.save(newUser);

  return {
    status: 'success',
    message: 'Đăng ký thành công',
    user: { email: savedUser.email }
  };
}
}
