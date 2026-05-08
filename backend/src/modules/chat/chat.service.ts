// chat.service.ts
import {
  Injectable,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan, Not } from 'typeorm';
import { ChatRoom } from './entities/chat-room.entity';
import { ChatMessage } from './entities/chat-message.entity';
import { ChatRoomStatus } from 'src/common/enums/chat-room-status.enum';
import { SenderRole } from 'src/common/enums/sender-role.enum';
import { SocketService } from 'src/modules/socket/socket.service';
import { SocketEvents } from 'src/modules/socket/socket.type';

const MESSAGE_LIMIT = 20;

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(ChatRoom)
    private readonly roomRepo: Repository<ChatRoom>,
    @InjectRepository(ChatMessage)
    private readonly messageRepo: Repository<ChatMessage>,
    private readonly socketService: SocketService,
  ) {}

  async openRoom(
    customer: { id: string },
    type: string = 'GENERAL',
    orderId?: string,
  ): Promise<ChatRoom> {
    const where: any = { customerId: customer.id, type };
    where.orderId = type === 'ORDER' ? orderId : null;

    let room = await this.roomRepo.findOne({
      where,
      relations: ['customer', 'order', 'assignedStaff'],
    });

    if (room) {
      if (
        room.status !== ChatRoomStatus.BLOCK &&
        room.status !== ChatRoomStatus.ONLINE
      ) {
        room.status = ChatRoomStatus.ONLINE;
        room = await this.roomRepo.save(room);
        this.socketService.emitToModule(
          'chat',
          SocketEvents.CHAT_ROOM_UPDATED,
          this.serializeRoom(room),
        );
      }
      return room;
    }

    const newRoom = this.roomRepo.create({
      type,
      customerId: customer.id,
      orderId: type === 'ORDER' ? orderId : null,
      status: ChatRoomStatus.ONLINE,
    });

    const saved = await this.roomRepo.save(newRoom);
    const roomWithRelations = await this.roomRepo.findOne({
      where: { id: saved.id },
      relations: ['customer', 'order'],
    });

    this.socketService.emitToModule(
      'chat',
      SocketEvents.CHAT_ROOM_NEW,
      this.serializeRoom(roomWithRelations),
    );

    return roomWithRelations;
  }

  async handleUserDisconnect(userId: string): Promise<void> {
    await this.roomRepo.update(
      {
        customerId: userId,
        type: 'GENERAL',
        status: Not(ChatRoomStatus.BLOCK),
      },
      { status: ChatRoomStatus.OFFLINE },
    );
  }

  async assertCanJoinRoom(
    roomId: string,
    actor: { id: string; type: string; permissions?: string[] },
  ): Promise<void> {
    const room = await this.roomRepo.findOne({ where: { id: roomId } });
    if (!room) throw new BadRequestException('Room not found');

    if (String(actor.type).toLowerCase() === 'admin') return;

    const permissions = actor.permissions?.map((p) => p.toUpperCase()) || [];
    if (permissions.includes('CHAT_ACCESS')) return;

    if (room.customerId !== actor.id) {
      throw new ForbiddenException('You cannot join this room');
    }
  }

  async claimRoom(
    roomId: string,
    staff: { id: string; name: string },
  ): Promise<ChatRoom> {
    const room = await this.roomRepo.findOne({
      where: { id: roomId },
      relations: ['customer', 'order'],
    });

    if (!room) throw new BadRequestException('Room not found');
    if (room.status === ChatRoomStatus.BLOCK)
      throw new BadRequestException('Room blocked');
    if (room.assignedStaffId) throw new BadRequestException('Already claimed');

    room.assignedStaffId = staff.id;
    const saved = await this.roomRepo.save(room);
    const payload = this.serializeRoom(saved);

    this.socketService.emitToModule(
      'chat',
      SocketEvents.CHAT_ROOM_CLAIMED,
      payload,
    );
    this.socketService.emitToUser(
      saved.customerId,
      SocketEvents.CHAT_ROOM_UPDATED,
      payload,
    );

    return saved;
  }

  async closeRoom(
    roomId: string,
    actor: { id: string; type: string },
  ): Promise<ChatRoom> {
    const room = await this.roomRepo.findOne({ where: { id: roomId } });

    if (!room) throw new BadRequestException('Room not found');
    if (room.status === ChatRoomStatus.BLOCK) {
      throw new BadRequestException('Room is blocked');
    }

    const isAdmin = actor.type === 'admin';
    const isOwnerStaff = room.assignedStaffId === actor.id;

    if (!isAdmin && !isOwnerStaff) {
      throw new ForbiddenException('Only the assigned staff or admin can close this room');
    }

    room.status = ChatRoomStatus.OFFLINE;
    const saved = await this.roomRepo.save(room);
    const payload = this.serializeRoom(saved);

    this.socketService.emitToModule(
      'chat',
      SocketEvents.CHAT_ROOM_UPDATED,
      payload,
    );
    this.socketService.emitToUser(
      saved.customerId,
      SocketEvents.CHAT_ROOM_UPDATED,
      payload,
    );

    return saved;
  }

  async sendMessage(
    roomId: string,
    sender: { id: string; name: string; type: string; permissions?: string[] },
    content: string,
  ): Promise<ChatMessage> {
    const room = await this.roomRepo.findOne({ where: { id: roomId } });

    if (!room) throw new BadRequestException('Room not found');
    if (room.status === ChatRoomStatus.BLOCK) {
      throw new BadRequestException('Room is blocked');
    }

    const senderRole = this.resolveSenderRole(sender);
    this.validateSendPermission(room, sender, senderRole);

    const message = this.messageRepo.create({
      roomId,
      senderId: sender.id,
      senderName: sender.name,
      senderRole,
      content: content.trim(),
    });

    const saved = await this.messageRepo.save(message);
    const payload = this.serializeMessage(saved);

    room.updatedAt = new Date();
    await this.roomRepo.save(room);

    this.socketService.emitToRoom(
      `chat_room_${roomId}`,
      SocketEvents.CHAT_MESSAGE,
      payload,
    );

    return saved;
  }

  async getAllRooms(): Promise<ChatRoom[]> {
    return this.roomRepo.find({
      relations: ['customer', 'order', 'assignedStaff'],
      order: { updatedAt: 'DESC' },
    });
  }

  async getMessages(roomId: string, cursor?: string): Promise<ChatMessage[]> {
    const where: any = { roomId };
    if (cursor) where.createdAt = LessThan(new Date(cursor));

    const messages = await this.messageRepo.find({
      where,
      order: { createdAt: 'DESC' },
      take: MESSAGE_LIMIT,
    });

    return messages.reverse();
  }

  private resolveSenderRole(sender: {
    type: string;
    permissions?: string[];
  }): SenderRole {
    if (sender.type === 'admin') return SenderRole.ADMIN;
    const perms = sender.permissions?.map((p) => p.toUpperCase()) || [];
    return perms.includes('CHAT_ACCESS')
      ? SenderRole.STAFF
      : SenderRole.CUSTOMER;
  }

  private validateSendPermission(
    room: ChatRoom,
    sender: { id: string },
    role: SenderRole,
  ): void {
    if (role === SenderRole.ADMIN) return;
    if (role === SenderRole.CUSTOMER) {
      if (room.customerId !== sender.id)
        throw new ForbiddenException('This is not your room');
      return;
    }

    if (room.assignedStaffId !== sender.id) {
      throw new ForbiddenException('You are not the assigned staff for this room');
    }
  }

  private serializeRoom(room: ChatRoom) {
    return {
      id: room.id,
      type: room.type,
      customerId: room.customerId,
      customerName: room.customer?.fullName || null,
      orderId: room.orderId,
      orderCode: room.order?.order_code || null,
      assignedStaffId: room.assignedStaffId,
      status: room.status,
      createdAt: room.createdAt,
      updatedAt: room.updatedAt,
    };
  }

  private serializeMessage(message: ChatMessage) {
    return {
      id: message.id,
      roomId: message.roomId,
      senderId: message.senderId,
      senderName: message.senderName,
      senderRole: message.senderRole,
      content: message.content,
      createdAt: message.createdAt,
    };
  }
}
