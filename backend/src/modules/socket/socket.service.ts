import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';

@Injectable()
export class SocketService {
  public server: Server = null;
  private onConnectedCallbacks: Array<(user: any) => Promise<void>> = [];
  private onDisconnectedCallbacks: Array<(user: any) => Promise<void>> = [];

  /**
   * Assigns a connected client to appropriate Socket.IO rooms based on:
   * - User ID (for direct messaging)
   * - User role/type (for role-based broadcasting)
   * - Authorized modules (for module-specific updates)
   *
   * This enables fine-grained real-time communication across the system.
   *
   * @param client - The connected socket instance
   * @param payload - Decoded JWT payload containing user information (id, type, modules)
   */
  joinUserToRooms(client: any, payload: any) {
    const userId = String(payload.id);

    // Join personal room (used for direct messages to a specific user)
    client.join(`user_${userId}`);

    // Join role-based room (e.g., admin, staff, etc.)
    if (payload.type) {
      const roleRoom = `room_role_${payload.type.toLowerCase()}`;
      client.join(roleRoom);
    }

    // Join module-based rooms (e.g., delivery, orders, etc.)
    if (payload.modules && Array.isArray(payload.modules)) {
      payload.modules.forEach((moduleName: string) => {
        const moduleRoom = `room_module_${moduleName.toLowerCase()}`;
        client.join(moduleRoom);
      });
    }
  }

  /**
   * Emits an event to all clients subscribed to a specific module.
   *
   * The target room must follow the naming convention:
   * `room_module_{moduleName}`
   *
   * Useful for sending updates to users who have access to a certain feature/module.
   *
   * @param moduleName - The module name (e.g., 'delivery', 'orders')
   * @param event - The event name to emit
   * @param payload - The data payload to send with the event
   */
  emitToModule(moduleName: string, event: string, payload: any) {
    if (this.server) {
      const roomName = `room_module_${moduleName.toLowerCase()}`;

      this.server.to(roomName).emit(event, payload);

      console.log(
        `[Socket] Broadcast to Module [${moduleName.toUpperCase()}]: Event [${event}]`,
      );
    } else {
      console.warn('[SocketService] Server instance is not initialized yet.');
    }
  }

  /**
   * Emits an event to a specific Socket.IO room.
   *
   * This is a low-level helper method used by other emit functions.
   *
   * @param room - The target room name
   * @param event - The event name to emit
   * @param payload - The data payload to send
   */
  emitToRoom(room: string, event: string, payload: any) {
    if (this.server) {
      this.server.to(room).emit(event, payload);
    }
  }

  /**
   * Emits an event directly to a specific user via their personal room.
   *
   * Internally uses the naming convention: `user_{userId}`
   *
   * @param userId - The target user's ID
   * @param event - The event name to emit
   * @param payload - The data payload to send
   */
  emitToUser(userId: string, event: string, payload: any) {
    this.emitToRoom(`user_${userId}`, event, payload);
  }

  /**
   * Broadcasts an event to all connected clients.
   *
   * Use this for global notifications where every user should receive the update.
   *
   * @param event - The event name to emit
   * @param payload - The data payload to send
   */
  emitToAll(event: string, payload: any) {
    if (this.server) {
      this.server.emit(event, payload);
    }
  }

  registerOnConnected(callback: (user: any) => Promise<void>) {
    this.onConnectedCallbacks.push(callback);
  }

  registerOnDisconnected(callback: (user: any) => Promise<void>) {
    this.onDisconnectedCallbacks.push(callback);
  }

  async triggerConnected(user: any) {
    for (const callback of this.onConnectedCallbacks) {
      await callback(user);
    }
  }

  async triggerDisconnected(user: any) {
    for (const callback of this.onDisconnectedCallbacks) {
      await callback(user);
    }
  }
}
