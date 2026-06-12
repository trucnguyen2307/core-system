/* src/modules/socket/socket.gateway.ts */
import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import { SocketService } from './socket.service';
import { UseGuards } from '@nestjs/common';
import { WsJwtGuard } from './guards/ws-jwt.guard';
import { IAuthenticatedSocket } from './interface/socket.interface';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as cookie from 'cookie';

@UseGuards(WsJwtGuard)
@WebSocketGateway({
  cors: {
    origin: (origin: string, callback: (err: Error | null, allow?: boolean) => void) => {
      const allowed = (process.env.FRONTEND_URL ?? 'http://localhost:4200')
        .split(',')
        .map((u) => u.trim());
      if (!origin || allowed.includes(origin) || origin.includes('localhost')) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS policy'));
      }
    },
    credentials: true,
  },
  transports: ['websocket'],
})
export class SocketGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer() server: Server;

  private activeUsers = new Map<string, number>();

  constructor(
    private readonly socketService: SocketService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  afterInit(server: Server) {
    this.socketService.server = server;
    console.log('✅ [Socket] Real-time System Initialized');
  }

  async handleConnection(client: IAuthenticatedSocket) {
    try {
      const cookiesHeader = client.handshake.headers.cookie;
      if (!cookiesHeader) return client.disconnect();

      const parsedCookies = cookie.parse(cookiesHeader);
      const adminToken = parsedCookies['accessToken'];
      const userToken = parsedCookies['user_access_token'];

      let token: string | undefined;
      let secretKey: string | undefined;

      if (adminToken) {
        token = adminToken;
        secretKey = 'jwt.accessTokenSecret';
      } else if (userToken) {
        token = userToken;
        secretKey = 'jwt.accessTokenSecret';
      }

      if (!token || !secretKey) return client.disconnect();

      const secret = this.configService.get(secretKey);
      const payload = await this.jwtService.verifyAsync(token, { secret });

      client.user = payload;
      const userId = String(payload.id);

      if (!userId) return client.disconnect();

      this.socketService.joinUserToRooms(client, payload);

      const currentCount = this.activeUsers.get(userId) || 0;
      this.activeUsers.set(userId, currentCount + 1);

      if (currentCount === 0) {
        await this.socketService.triggerConnected(payload);
        console.log(
          `🌐 [${payload.type.toUpperCase()}] ${payload.name} is ONLINE`,
        );
      }
    } catch (err) {
      client.disconnect();
    }
  }

  handleDisconnect(client: IAuthenticatedSocket) {
    console.log('❌ SOCKET DISCONNECT');

    if (client.user) {
      console.log('Disconnected User:', client.user);

      const userId = String(client.user.id);
      const currentCount = this.activeUsers.get(userId) || 1;

      console.log('Current Count:', currentCount);

      if (currentCount <= 1) {
        this.activeUsers.delete(userId);

        console.log('TRIGGER DISCONNECTED');

        this.socketService.triggerDisconnected(client.user);

        console.log(
          `🔌 [${client.user.type.toUpperCase()}] ${client.user.name} is OFFLINE`,
        );
      } else {
        this.activeUsers.set(userId, currentCount - 1);
      }
    }
  }

  @SubscribeMessage('ping')
  handleIdentity(client: IAuthenticatedSocket) {
    return { status: 'success', identity: client.user };
  }
}
