import {
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Request, Response } from 'express';
import { AccountStatus } from 'src/common/enums/account-status.enum';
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
      const rawPermissions = staff.role?.permissions || [];

      const permissions = rawPermissions.map((p: any) => ({
        code: p.code,
      }));

      const modules = [
        ...new Set(rawPermissions.map((p: any) => p.module)),
      ].filter(Boolean);

      return {
        id: staff.id,
        email: staff.email,
        name: staff.name,
        role: {
          id: staff.role.id,
          name: staff.role.name,
        },
        permissions,
        modules,
      };
    } catch {
      throw new Error('Không thể tạo payload');
    }
  }

  // Handle staff login and return JWT tokens
  async login(dto: StaffLoginDto, req: Request, res: Response) {
    try {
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
        throw new InternalServerErrorException(
          'Email hoặc mật khẩu không đúng',
        );
      }

      if (staff.status !== AccountStatus.ACTIVE) {
        throw new InternalServerErrorException('Tài khoản chưa được kích hoạt');
      }

      const isValid = await bcrypt.compare(dto.password, staff.password);

      if (!isValid) {
        throw new InternalServerErrorException(
          'Email hoặc mật khẩu không đúng',
        );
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

      res.cookie('accessToken', accessToken, {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 30 * 60 * 1000,
      });

      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000,
      });

      return {
        user: payload,
      };
    } catch (error) {
      if (error.message) {
        throw new InternalServerErrorException(error.message);
      }
      throw new InternalServerErrorException(
        'Đã xảy ra lỗi trong quá trình đăng nhập',
      );
    }
  }

  // Refresh accessToken using refreshToken (rotate token)
  async refreshToken(req: Request, res: Response) {
    const oldRefreshToken = req.cookies?.refreshToken;

    if (!oldRefreshToken) {
      throw new UnauthorizedException('Không tìm thấy refresh token');
    }

    try {
      const jwt = this.configService.getOrThrow<JwtConfig>('jwt');

      try {
        await this.jwtService.verifyAsync(oldRefreshToken, {
          secret: jwt.refreshTokenSecret,
          clockTolerance: 5,
        });
      } catch (e) {
        throw new UnauthorizedException('Phiên làm việc đã hết hạn');
      }

      const decoded = this.jwtService.decode(oldRefreshToken) as any;
      const tokens = await this.refreshTokenRepo.find({
        where: { staff: { id: decoded.id } },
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

      if (
        !validToken ||
        validToken.isRevoked ||
        validToken.expiresAt < new Date()
      ) {
        throw new UnauthorizedException('Token không hợp lệ hoặc đã hết hạn');
      }

      const staff = validToken.staff;
      const payload = this.buildPayload(staff);
      const { accessToken, refreshToken: newRefreshToken } =
        await this.generateTokens(payload);

      validToken.token = await bcrypt.hash(newRefreshToken, 10);
      validToken.expiresAt = new Date(
        Date.now() + this.parseExpiresIn(jwt.refreshTokenExpiresIn),
      );
      await this.refreshTokenRepo.save(validToken);

      res.cookie('accessToken', accessToken, {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 30 * 60 * 1000,
      });

      res.cookie('refreshToken', newRefreshToken, {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000,
      });

      return { message: 'Refresh thành công' };
    } catch (error) {
      res.clearCookie('accessToken');
      res.clearCookie('refreshToken');

      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Phiên làm việc không hợp lệ');
    }
  }

  // Logout: mark refresh token as revoked
  async logout(req: Request, res: Response) {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      throw new InternalServerErrorException('Không tìm thấy token');
    }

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
      throw new InternalServerErrorException('Token không hợp lệ');
    }

    validToken.isRevoked = true;
    await this.refreshTokenRepo.save(validToken);

    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');

    return { message: 'Logout thành công' };
  }

  async getMe(req: Request) {
    if (!req.user) {
      throw new InternalServerErrorException(
        'Không tìm thấy thông tin người dùng',
      );
    }

    return {
      user: req.user,
    };
  }
}
