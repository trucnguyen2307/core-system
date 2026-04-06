import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Request } from 'express';
import { JwtConfig } from 'src/config/jwt.config';
import { Repository } from 'typeorm';
import { UAParser } from 'ua-parser-js';
import { RefreshToken } from '../refresh-token/refresh-token.entity';
import { StaffLoginDto } from '../staffs/dto/StaffLoginDto';
import { StaffsService } from '../staffs/staffs.service';
import { AccountStatus } from 'src/common/enums/account-status.enum';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepo: Repository<RefreshToken>,
    private readonly staffsService: StaffsService,
  ) {}

  // Convert expiresIn string (e.g. 15m, 7d) to milliseconds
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

  // Generate accessToken and refreshToken from payload
  private async generateTokens(payload: any) {
    const jwt = this.configService.getOrThrow<JwtConfig>('jwt');

    const accessToken = await this.jwtService.signAsync(payload, {
      secret: jwt.accessTokenSecret,
      expiresIn: '30m',
    } as JwtSignOptions);

    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: jwt.refreshTokenSecret,
      expiresIn: '1d',
    } as JwtSignOptions);

    return { accessToken, refreshToken };
  }

  // Build JWT payload from staff entity
  private buildPayload(staff: any) {
    try {
      return {
        id: staff.id,
        email: staff.email,
        role: {
          id: staff.role.id,
          name: staff.role.name,
        },
        permissions:
          staff.role?.permissions?.map((p) => ({
            code: p.code,
          })) || [],
      };
    } catch {
      throw new Error('Không thể tạo payload');
    }
  }

  // Handle staff login and return JWT tokens
  async login(dto: StaffLoginDto, req: Request) {
    const userAgent = req.headers['user-agent'] || '';
    const ip = req.ip;

    const parser = new UAParser(userAgent);
    const device = parser.getDevice().model || 'PC';
    const browser = parser.getBrowser().name || 'Unknown';
    const os = parser.getOS().name || 'Unknown';

    const email = dto.email.trim();

    const staff = await this.staffsService.findOne({
      where: { email },
      relations: ['role', 'role.permissions'],
    });

    if (!staff) {

      throw new Error('Email hoặc mật khẩu không đúng');
    }

    if (staff.status !== AccountStatus.ACTIVE) {
      throw new Error('Tài khoản chưa được kích hoạt ');

    }

    const isValid = await bcrypt.compare(dto.password, staff.password);

    if (!isValid) {

      throw new Error('Email hoặc mật khẩu không đúng');

    }

    const payload = this.buildPayload(staff);

    const { accessToken, refreshToken } = await this.generateTokens(payload);

    const jwt = this.configService.getOrThrow<JwtConfig>('jwt');

    await this.refreshTokenRepo.save({
      staff,
      token: await bcrypt.hash(refreshToken, 10),
      expiresAt: new Date(
        Date.now() + this.parseExpiresIn(jwt.refreshTokenExpiresIn),
      ),
      ipAddress: ip,
      userAgent,
      device,
      browser,
      os,
    });

    return { accessToken, refreshToken };
  }

  // Refresh accessToken using refreshToken (rotate token)
  async refreshToken(oldRefreshToken: string) {
    const jwt = this.configService.getOrThrow<JwtConfig>('jwt');

    try {
      await this.jwtService.verifyAsync(oldRefreshToken, {
        secret: jwt.refreshTokenSecret,
        clockTolerance: 5,
      });
    } catch (e) {
      if (e.name === 'TokenExpiredError') {
        throw new Error('Refresh token đã hết hạn');
      }
      throw new Error('Refresh token không hợp lệ');
    }

    const tokens = await this.refreshTokenRepo.find({
      relations: ['staff', 'staff.role', 'staff.role.permissions'],
    });

    let validToken: RefreshToken | null = null;

    for (const t of tokens) {
      const isMatch = await bcrypt.compare(oldRefreshToken, t.token);
      if (isMatch) {
        validToken = t;
        break;
      }
    }

    if (!validToken) {
      throw new Error('Refresh token không hợp lệ');
    }

    if (validToken.expiresAt < new Date()) {
      throw new Error('Refresh token đã hết hạn');
    }

    const staff = validToken.staff;
    const newPayload = this.buildPayload(staff);
    const { accessToken, refreshToken } = await this.generateTokens(newPayload);

    // Update the existing refresh token record instead of removing it
    validToken.token = await bcrypt.hash(refreshToken, 10);
    validToken.expiresAt = new Date(
      Date.now() + this.parseExpiresIn(jwt.refreshTokenExpiresIn),
    );

    await this.refreshTokenRepo.save(validToken);

    return { accessToken, refreshToken };
  }
  // Logout: mark refresh token as revoked
  async logout(refreshToken: string) {
    const tokens = await this.refreshTokenRepo.find({
      relations: ['staff'],
    });

    let validToken: RefreshToken | null = null;

    for (const t of tokens) {
      const isMatch = await bcrypt.compare(refreshToken, t.token);
      if (isMatch) {
        validToken = t;
        break;
      }
    }

    if (!validToken) {
      throw new Error('Token không hợp lệ');
    }

    validToken.isRevoked = true;
    await this.refreshTokenRepo.save(validToken);

    return { message: 'Logout thành công' };
  }
}