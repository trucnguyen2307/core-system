import { Injectable } from '@angular/core';
import { Socket } from 'ngx-socket-io';

@Injectable({ providedIn: 'root' })
export class SocketService {
  constructor(private socket: Socket) {
    this.socket.on('connect', () => {
      console.log('✅ [Socket] Connected to server successfully');
    });

    this.socket.on('connect_error', (err: any) => {
      console.error('❌ [Socket] Connection error:', err.message);
      if (err.message === 'UNAUTHORIZED_ACCESS') {
        this.socket.disconnect();
      }
    });
  }

  connect() {
    if (!this.socket.ioSocket?.connected) {
      this.socket.connect();
    }
  }

  reconnect() {
    this.socket.disconnect();
    this.socket.connect();
  }

  disconnect() {
    this.socket.disconnect();
  }

  pingServer() {
    this.socket.emit('ping', (response: any) => {
      console.log('📡 [Ping Response]:', response);
    });
  }
}
