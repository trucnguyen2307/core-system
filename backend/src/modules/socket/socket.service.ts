import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';

@Injectable()
export class SocketService {
  public server: Server = null;

  // SEND TO ROOM
  emitToRoom(room: string, event: string, payload: any) {
    if (this.server) {
      this.server.to(room).emit(event, payload);
    }
  }

  // SEND TO USER
  emitToUser(userId: string, event: string, payload: any) {
    this.emitToRoom(`user_${userId}`, event, payload);
  }

  // SEND TO ALL
  emitToAll(event: string, payload: any) {
    if (this.server) {
      this.server.emit(event, payload);
    }
  }
}
