// src/modules/socket/socket.gateway.ts
import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { SocketService } from './socket.service';

@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
  transports: ['websocket'],
})
export class SocketGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer() server: Server;

  constructor(private readonly socketService: SocketService) {}

  afterInit(server: Server) {
    this.socketService.server = server;
    console.log('✅ [Socket] Real-time Server đã sẵn sàng!');
  }

  handleConnection(client: Socket) {
    console.log(`🔌 Client kết nối: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`❌ Client đã thoát: ${client.id}`);
  }

  @SubscribeMessage('ping')
  handlePing(client: Socket, data: any) {
    console.log('📥 Nhận tín hiệu Ping từ Client:', data);
    return { event: 'pong', data: 'Backend đã nghe rõ, trả lời!' };
  }
}
