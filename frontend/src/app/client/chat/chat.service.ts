import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ChatService {

  private socket: Socket;

  constructor() {
    this.socket = io('http://localhost:3000', {
      transports: ['websocket']
    });
  }

  // 📤 send message (text / image / voice)
  sendMessage(data: any) {
    this.socket.emit('send_message', {
      ...data,
      timestamp: new Date()
    });
  }

  // 📥 realtime message
  onMessage(): Observable<any> {
    return new Observable(observer => {
      const handler = (msg: any) => observer.next(msg);

      this.socket.on('receive_message', handler);

      return () => {
        this.socket.off('receive_message', handler);
      };
    });
  }

  // 📥 load history
  loadMessages(roomId: string) {
    this.socket.emit('load_messages', roomId);
  }

  onLoadMessages(): Observable<any> {
    return new Observable(observer => {
      const handler = (msgs: any) => observer.next(msgs);

      this.socket.on('load_messages_result', handler);

      return () => {
        this.socket.off('load_messages_result', handler);
      };
    });
  }

  // ❌ optional: join room
  joinRoom(roomId: string) {
    this.socket.emit('join_room', roomId);
  }

  // ❌ optional: disconnect
  disconnect() {
    this.socket.disconnect();
  }
}