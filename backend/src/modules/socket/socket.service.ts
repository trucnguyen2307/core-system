import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChatRoom } from '../chat/entities/chat-room.entity';
import { ChatRoomStatus } from 'src/common/enums/chat-room-status.enum';

@Injectable()
export class SocketService {
  public server: Server = null;

  constructor(
    @InjectRepository(ChatRoom)
    private readonly chatRoomRepo: Repository<ChatRoom>,
  ) {}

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

    const expectedRooms: string[] = [`user_${userId}`];

    // Join role-based room (e.g., admin, staff, etc.)
    if (payload.type) {
      const roleRoom = `room_role_${payload.type.toLowerCase()}`;
      client.join(roleRoom);
      expectedRooms.push(roleRoom);
    }

    // Join module-based rooms (e.g., delivery, orders, etc.)
    if (payload.modules && Array.isArray(payload.modules)) {
      payload.modules.forEach((moduleName: string) => {
        const moduleRoom = `room_module_${moduleName.toLowerCase()}`;
        client.join(moduleRoom);
        expectedRooms.push(moduleRoom);
      });
    }

    try {
      const joinedRooms =
        client?.rooms instanceof Set ? Array.from(client.rooms) : undefined;
      console.log('[Socket] joinUserToRooms:', {
        userId,
        type: payload?.type,
        modules: payload?.modules,
        expectedRooms,
        joinedRooms,
      });
    } catch {
      // no-op (avoid breaking connection flow due to logging)
    }
  }

  async updateCustomerChatPresenceIfNeeded(
    payload: any,
    isOnline: boolean,
  ): Promise<void> {
    const type = String(payload?.type || '').toUpperCase();
    if (type !== 'USER') return;

    const userId = payload?.id;
    if (!userId) return;

    const nextStatus = isOnline
      ? ChatRoomStatus.ONLINE
      : ChatRoomStatus.OFFLINE;

    let room = await this.chatRoomRepo.findOne({
      where: {
        customerId: userId,
        type: 'GENERAL',
      },
    });

    if (!room) {
      try {
        const newRoom = this.chatRoomRepo.create({
          customerId: userId,
          type: 'GENERAL',
          status: nextStatus,
        });
        await this.chatRoomRepo.save(newRoom);
      } catch (error) {
        console.error('Lỗi khi tạo phòng chat mới:', error.message);
      }
      return;
    }

    if (room.status === ChatRoomStatus.BLOCK) return;

    if (room.status !== nextStatus) {
      await this.chatRoomRepo.update(room.id, { status: nextStatus });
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
}
