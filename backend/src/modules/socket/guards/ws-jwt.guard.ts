import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { WsException } from '@nestjs/websockets';
import * as cookie from 'cookie';
import { IAuthenticatedSocket } from '../interface/socket.interface';

@Injectable()
export class WsJwtGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  /**
   * Identifies user type via cookie key and validates the corresponding JWT
   */
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const client: IAuthenticatedSocket = context.switchToWs().getClient();
    const cookiesHeader = client.handshake.headers.cookie;

    if (!cookiesHeader) {
      throw new WsException('MISSING_CREDENTIALS');
    }

    const parsedCookies = cookie.parse(cookiesHeader);
    const adminToken = parsedCookies['accessToken'];
    const userToken = parsedCookies['user_access_token'];

    // Early exit if no relevant tokens are present
    if (!adminToken && !userToken) {
      throw new WsException('UNAUTHORIZED_ACCESS');
    }

    const isAdmin = !!adminToken;
    const token = isAdmin ? adminToken : userToken;
    const secret = isAdmin
      ? this.configService.get('jwt.accessTokenSecret')
      : this.configService.get('jwt.accessTokenSecret');
    try {
      const payload = await this.jwtService.verifyAsync(token, { secret });
      client.user = payload;

      return true;
    } catch (error) {
      throw new WsException('TOKEN_EXPIRED_OR_INVALID');
    }
  }
}
