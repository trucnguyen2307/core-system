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

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(UserRefreshToken)
    private readonly refreshTokenRepo: Repository<UserRefreshToken>,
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

  /**
   * Register new customer account
   */
  async register(dto: UserRegisterDto, req: Request, res: Response) {
    const existingUser = await this.userRepository.findOne({
      where: { email: dto.email },
    });
    if (existingUser) throw new BadRequestException('Email already exists');

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = this.userRepository.create({
      ...dto,
      password: hashedPassword,
    });

    await this.userRepository.save(user);
    return { message: 'Registration successful' };
  }

  /**
   * Authenticate user and set secure cookies
   */
  async login(dto: UserLoginDto, req: Request, res: Response) {
    try {
      const userAgent = req.headers['user-agent'] || '';
      const ip = req.ip;
      const parser = new UAParser(userAgent);
      const ua = parser.getResult();

      const user = await this.userRepository.findOne({
        where: { email: dto.email },
      });
      if (!user) throw new UnauthorizedException('Invalid email or password');

      const isMatch = await bcrypt.compare(dto.password, user.password);
      if (!isMatch)
        throw new UnauthorizedException('Invalid email or password');

      const payload = this.buildPayload(user);
      const { accessToken, refreshToken } = await this.generateTokens(payload);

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
    if (!oldRefreshToken) throw new UnauthorizedException('Session not found');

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

      if (!user || user.status !== 'active') {
        throw new UnauthorizedException(
          'User account is inactive or not found',
        );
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

      return { message: 'Refresh success' };
    } catch (err) {
      res.clearCookie('user_access_token');
      res.clearCookie('user_refresh_token');

      if (err instanceof UnauthorizedException) throw err;
      throw new UnauthorizedException('Session expired');
    }
  }

  /**
   * Revoke session and clear cookies
   * Using isRevoked to maintain login history
   */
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

  /**
   * Placeholder for forgot password logic
   */
  async forgotPassword(email: string) {
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) throw new BadRequestException('User not found');

    return { message: 'Password reset instructions sent to email' };
  }
}
