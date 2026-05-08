// chat.gateway.ts
import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { ChatService } from './chat.service';
import { IAuthenticatedSocket } from 'src/modules/socket/interface/socket.interface';
import { SocketEvents } from 'src/modules/socket/socket.type';

@WebSocketGateway({
  cors: {
    origin: ['http://localhost:4200', 'http://localhost:3000'],
    credentials: true,
  },
  transports: ['websocket'],
})
export class ChatGateway implements OnGatewayDisconnect {
  constructor(private readonly chatService: ChatService) {}

  async handleDisconnect(client: IAuthenticatedSocket) {
    if (client.user && client.user.type === 'USER') {
      await this.chatService.handleUserDisconnect(String(client.user.id));
    }
  }

  @SubscribeMessage('room:open')
  async handleOpenRoom(
    @ConnectedSocket() client: IAuthenticatedSocket,
    @MessageBody() body: { type?: string; orderId?: string },
  ) {
    if (!client.user) return;
    try {
      const room = await this.chatService.openRoom(
        { id: String(client.user.id) },
        body.type || 'GENERAL',
        body.orderId,
      );
      client.join(`chat_room_${room.id}`);
      client.emit('room:opened', room);
    } catch (err) {
      client.emit(SocketEvents.CHAT_ERROR, { message: err.message });
    }
  }

  @SubscribeMessage('room:claim')
  async handleClaimRoom(
    @ConnectedSocket() client: IAuthenticatedSocket,
    @MessageBody() body: { roomId: string },
  ) {
    if (!client.user || !this.hasPermission(client)) {
      return client.emit(SocketEvents.CHAT_ERROR, { message: 'Forbidden' });
    }
    try {
      const room = await this.chatService.claimRoom(body.roomId, {
        id: String(client.user.id),
        name: client.user.name,
      });
      client.join(`chat_room_${room.id}`);
      client.emit('room:claimed', room);
    } catch (err) {
      client.emit(SocketEvents.CHAT_ERROR, { message: err.message });
    }
  }

  @SubscribeMessage('room:join')
  async handleJoinRoom(
    @ConnectedSocket() client: IAuthenticatedSocket,
    @MessageBody() body: { roomId: string },
  ) {
    if (!client.user) return;
    try {
      await this.chatService.assertCanJoinRoom(body.roomId, {
        id: String(client.user.id),
        type: client.user.type,
        permissions: this.getPermissions(client),
      });
      client.join(`chat_room_${body.roomId}`);
      client.emit('room:joined', { roomId: body.roomId });
    } catch (err) {
      client.emit(SocketEvents.CHAT_ERROR, { message: err.message });
    }
  }

  @SubscribeMessage('message:send')
  async handleSendMessage(
    @ConnectedSocket() client: IAuthenticatedSocket,
    @MessageBody() body: { roomId: string; content: string },
  ) {
    if (!client.user || !body.content?.trim()) return;
    try {
      await this.chatService.sendMessage(
        body.roomId,
        {
          id: String(client.user.id),
          name: client.user.name,
          type: client.user.type,
          permissions: this.getPermissions(client),
        },
        body.content,
      );
    } catch (err) {
      client.emit(SocketEvents.CHAT_ERROR, { message: err.message });
    }
  }

  @SubscribeMessage('room:close')
  async handleCloseRoom(
    @ConnectedSocket() client: IAuthenticatedSocket,
    @MessageBody() body: { roomId: string },
  ) {
    if (!client.user || !this.hasPermission(client)) {
      return client.emit(SocketEvents.CHAT_ERROR, { message: 'Forbidden' });
    }
    try {
      await this.chatService.closeRoom(body.roomId, {
        id: String(client.user.id),
        type: client.user.type,
      });
    } catch (err) {
      client.emit(SocketEvents.CHAT_ERROR, { message: err.message });
    }
  }

  private hasPermission(client: IAuthenticatedSocket): boolean {
    if (client.user?.type === 'ADMIN') return true;
    return this.getPermissions(client).includes('CHAT_ACCESS');
  }

  private getPermissions(client: IAuthenticatedSocket): string[] {
    const user = client.user as any;
    return user?.permissions?.map((p: string) => p.toUpperCase()) || [];
  }
}
