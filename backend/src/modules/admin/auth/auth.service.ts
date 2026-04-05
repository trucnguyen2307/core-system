import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Request } from 'express';
import { StaffStatus } from 'src/common/enums/staff-status.enum';
import { JwtConfig } from 'src/config/jwt.config';
import { Repository } from 'typeorm';
import { UAParser } from 'ua-parser-js';
import { RefreshToken } from '../refresh-token/refresh-token.entity';
import { StaffLoginDto } from '../staffs/dto/StaffLoginDto';
import { StaffsService } from '../staffs/staffs.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepo: Repository<RefreshToken>,
    private readonly staffsService: StaffsService,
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

  async login(dto: StaffLoginDto, req: Request) {
    const userAgent = req.headers['user-agent'];
    const ip = req.ip;
    const parser = new UAParser(userAgent);
    const device = parser.getDevice().model || 'PC';
    const browser = parser.getBrowser().name;
    const os = parser.getOS().name;

    const staff = await this.staffsService.findOne({
      where: { email: dto.email },
      relations: ['role', 'role.permissions'],
    });

    if (!staff) {
      throw new Error('Invalid email or password');
    }

    if (staff.status !== StaffStatus.ACTIVE) {
      throw new Error('Staff is not active');
    }

    const isValid = await bcrypt.compare(dto.password, staff.password);
    if (!isValid) {
      throw new Error('Invalid email or password');
    }

    const payload = {
      id: staff.id,
      email: staff.email,
      role: {
        id: staff.role.id,
        name: staff.role.name,
      },
      permissions: staff.role.permissions.map((p) => ({
        code: p.code,
        url: p.url,
      })),
    };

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

    // 7. Return
    return { accessToken, refreshToken };
  }
}
