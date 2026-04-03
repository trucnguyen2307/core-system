import { JwtService } from '@nestjs/jwt';

import { Injectable } from '@nestjs/common';

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  createToken(payload: any) {
    const accessToken = this.jwtService.sign(payload, {
      expiresIn: '1m',
    });

    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: '30m',
    });

    return { accessToken, refreshToken };
  }
}
