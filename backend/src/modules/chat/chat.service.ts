import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Brackets } from 'typeorm';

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
  ) {
    this.socketService.registerOnConnected(async (user) => {
      if (user.type === 'USER') {
        await this.setRoomOnline(user.id);
      }
    });

    this.socketService.registerOnDisconnected(async (user) => {
      if (user.type === 'USER') {
        await this.setRoomOffline(user.id);
      }
    });
  }

  /**
   * Create or retrieve a GENERAL chat room for customer support
   */
  async createGeneralRoom(customerId: string): Promise<ChatRoom> {
    return this.findOrCreateRoom({
      customerId,
      type: 'GENERAL',
    });
  }

  /**
   * Create or retrieve an ORDER chat room
   */
  async createOrderRoom(
    customerId: string,
    orderId: string,
  ): Promise<ChatRoom> {
    return this.findOrCreateRoom({
      customerId,
      type: 'ORDER',
      orderId,
    });
  }

  /**
   * Retrieve messages for a room with cursor-based pagination
   */
  async getMessages(roomId: string, cursor?: string): Promise<ChatMessage[]> {
    const room = await this.roomRepo.findOne({
      where: { id: roomId },
    });

    if (!room) {
      throw new NotFoundException('Chat room not found');
    }

    const query = this.messageRepo
      .createQueryBuilder('msg')
      .where('msg.roomId = :roomId', { roomId });

    if (cursor) {
      query.andWhere('msg.createdAt < :cursor', {
        cursor: new Date(cursor),
      });
    }

    const messages = await query
      .orderBy('msg.createdAt', 'DESC')
      .take(MESSAGE_LIMIT)
      .getMany();

    return messages.reverse();
  }

  /**
   * Handle sending a new message and notifying relevant parties
   */
  async sendMessage(
    roomId: string,
    sender: {
      id: string;
      name: string;
      type: string;
      permissions?: string[];
    },
    content: string,
  ): Promise<ChatMessage> {
    const room = await this.roomRepo.findOne({
      where: { id: roomId },
    });

    if (!room) {
      throw new NotFoundException('Chat room not found');
    }

    if (room.status === ChatRoomStatus.BLOCK) {
      throw new ForbiddenException('Room is blocked');
    }

    const senderRole = this.resolveSenderRole(sender);

    this.validateParticipation(room, sender.id, senderRole);

    const message = this.messageRepo.create({
      roomId,
      senderId: sender.id,
      senderName: sender.name,
      senderRole,
      content: content.trim(),
    });

    const saved = await this.messageRepo.save(message);

    room.updatedAt = new Date();

    await this.roomRepo.save(room);

    const payload = this.serializeMessage(saved);

    this.socketService.emitToRoom(
      `chat_room_${roomId}`,
      SocketEvents.CHAT_MESSAGE,
      payload,
    );

    this.socketService.emitToModule(
      'adminchat',
      SocketEvents.CHAT_MESSAGE,
      payload,
    );

    return saved;
  }

  /**
   * Change room status
   */
  async updateRoomStatus(
    roomId: string,
    status: ChatRoomStatus,
  ): Promise<ChatRoom> {
    const room = await this.roomRepo.findOne({
      where: { id: roomId },
      relations: ['customer', 'order', 'assignedStaff'],
    });

    if (!room) {
      throw new NotFoundException('Chat room not found');
    }

    room.status = status;

    const saved = await this.roomRepo.save(room);

    const payload = this.serializeRoom(saved);

    /**
     * Emit room status event
     */
    this.socketService.emitToModule(
      'adminchat',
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

  /**
   * Mark customer support room as online
   */
  async setRoomOnline(customerId: string): Promise<void> {
    const room = await this.roomRepo.findOne({
      where: {
        customerId,
        type: 'GENERAL',
      },
      relations: ['customer', 'order', 'assignedStaff'],
    });

    if (!room) {
      return;
    }

    if (room.status === ChatRoomStatus.BLOCK) {
      return;
    }

    room.status = ChatRoomStatus.ONLINE;

    const saved = await this.roomRepo.save(room);

    this.broadcastRoomUpdate(saved, SocketEvents.CHAT_ROOM_UPDATED);
  }

  /**
   * Mark customer support room as offline
   */
  async setRoomOffline(customerId: string): Promise<void> {
    const room = await this.roomRepo.findOne({
      where: {
        customerId,
        type: 'GENERAL',
      },
      relations: ['customer', 'order', 'assignedStaff'],
    });

    if (!room) {
      return;
    }

    if (room.status === ChatRoomStatus.BLOCK) {
      return;
    }

    room.status = ChatRoomStatus.OFFLINE;

    const saved = await this.roomRepo.save(room);

    this.broadcastRoomUpdate(saved, SocketEvents.CHAT_ROOM_UPDATED);
  }

  /**
   * Block a chat room
   */
  async blockRoom(roomId: string): Promise<ChatRoom> {
    return this.updateRoomStatus(roomId, ChatRoomStatus.BLOCK);
  }

  /**
   * Assign a staff member to a chat room using transaction lock
   */
  async claimRoom(
    roomId: string,
    staff: {
      id: string;
      name: string;
    },
  ): Promise<ChatRoom> {
    return this.roomRepo.manager.transaction(async (manager) => {
      const room = await manager.findOne(ChatRoom, {
        where: { id: roomId },
        relations: ['customer', 'order', 'assignedStaff'],
        lock: {
          mode: 'pessimistic_write',
        },
      });

      if (!room) {
        throw new NotFoundException('Chat room not found');
      }

      if (room.status === ChatRoomStatus.BLOCK) {
        throw new BadRequestException('Room is blocked');
      }

      if (room.assignedStaffId) {
        throw new BadRequestException('Room already claimed by another staff');
      }

      room.assignedStaffId = staff.id;

      const saved = await manager.save(room);

      const payload = this.serializeRoom(saved);

      /**
       * Notify admin module
       */
      this.socketService.emitToModule(
        'adminchat',
        SocketEvents.CHAT_ROOM_CLAIMED,
        payload,
      );

      /**
       * Notify customer
       */
      this.socketService.emitToUser(
        saved.customerId,
        SocketEvents.CHAT_ROOM_UPDATED,
        payload,
      );

      return saved;
    });
  }

  /**
   * Paginate chat rooms with filters and search
   */
  async paginateRooms(
    page = 1,
    limit = 10,
    search?: string,
    filters: any = {},
  ) {
    const query = this.roomRepo
      .createQueryBuilder('room')
      .leftJoinAndSelect('room.customer', 'customer')
      .leftJoinAndSelect('customer.orders', 'customerOrders')
      .leftJoinAndSelect('room.order', 'order')
      .leftJoinAndSelect('order.payment_method', 'paymentMethod')
      .leftJoinAndSelect('order.delivery_method', 'deliveryMethod')
      .leftJoinAndSelect('order.payments', 'payments')
      .leftJoinAndSelect('room.assignedStaff', 'staff');

    if (filters.status) {
      query.andWhere('room.status = :status', {
        status: filters.status,
      });
    }

    if (filters.type) {
      query.andWhere('room.type = :type', {
        type: filters.type,
      });
    }

    if (filters.assignedStaffId) {
      query.andWhere('room.assignedStaffId = :staffId', {
        staffId: filters.assignedStaffId,
      });
    }

    if (search) {
      query.andWhere(
        new Brackets((qb) => {
          qb.where('customer.fullName ILike :search', {
            search: `%${search}%`,
          }).orWhere('order.order_code ILike :search', {
            search: `%${search}%`,
          });
        }),
      );
    }

    const [data, total] = await query
      .orderBy('room.updatedAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data: data.map((room) => this.serializeRoom(room)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Create or retrieve a chat room
   */
  private async findOrCreateRoom(payload: {
    customerId: string;
    type: string;
    orderId?: string;
  }): Promise<ChatRoom> {
    const where: any = {
      customerId: payload.customerId,
      type: payload.type,
    };

    if (payload.type === 'ORDER') {
      where.orderId = payload.orderId;
    }

    let room = await this.roomRepo.findOne({
      where,
      relations: ['customer', 'order', 'assignedStaff'],
    });

    if (room) {
      if (room.status !== ChatRoomStatus.BLOCK) {
        room.status = ChatRoomStatus.ONLINE;

        room = await this.roomRepo.save(room);

        this.broadcastRoomUpdate(room, SocketEvents.CHAT_ROOM_UPDATED);
      }

      return room;
    }

    const created = this.roomRepo.create({
      customerId: payload.customerId,
      type: payload.type,
      orderId: payload.orderId || null,
      status: ChatRoomStatus.ONLINE,
    });

    const saved = await this.roomRepo.save(created);

    const roomWithRelations = await this.roomRepo.findOne({
      where: {
        id: saved.id,
      },
      relations: ['customer', 'order', 'assignedStaff'],
    });

    this.socketService.emitToModule(
      'adminchat',
      SocketEvents.CHAT_ROOM_NEW,
      this.serializeRoom(roomWithRelations),
    );

    return roomWithRelations;
  }

  /**
   * Resolve sender role
   */
  private resolveSenderRole(sender: any): SenderRole {
    if (sender.type === 'admin') {
      return SenderRole.ADMIN;
    }

    return sender.permissions?.includes('CHAT_ACCESS')
      ? SenderRole.STAFF
      : SenderRole.CUSTOMER;
  }

  /**
   * Validate room participation
   */
  private validateParticipation(
    room: ChatRoom,
    senderId: string,
    role: SenderRole,
  ): void {
    if (role === SenderRole.ADMIN) {
      return;
    }

    if (role === SenderRole.CUSTOMER && room.customerId !== senderId) {
      throw new ForbiddenException();
    }

    if (role === SenderRole.STAFF && room.assignedStaffId !== senderId) {
      throw new ForbiddenException();
    }
  }

  /**
   * Broadcast room update event
   */
  private broadcastRoomUpdate(room: ChatRoom, event: SocketEvents): void {
    const payload = this.serializeRoom(room);

    this.socketService.emitToModule('adminchat', event, payload);

    this.socketService.emitToUser(room.customerId, event, payload);

    console.log(`[ChatService] Broadcast Room Update -> Event: ${event}`, {
      roomId: room.id,
      customerId: room.customerId,
      type: room.type,
      status: room.status,
    });
  }
  /**
   * Serialize room response
   */
  private serializeRoom(room: ChatRoom) {
    return {
      id: room.id,
      type: room.type,

      status: room.status,

      customerId: room.customerId,

      customer: room.customer
        ? {
            id: room.customer.id,
            fullName: room.customer.fullName,
            email: room.customer.email,
            phone: room.customer.phone,
            avatar: room.customer.avatar,
            status: room.customer.status,

            orders:
              room.customer.orders?.map((order) => ({
                id: order.id,
                order_code: order.order_code,
                status: order.status,
                total_amount: order.total_amount,
                shipping_address: order.shipping_address,
                receiver_name: order.receiver_name,
                receiver_phone: order.receiver_phone,
                createdAt: order.createdAt,
              })) || [],
          }
        : null,

      orderId: room.orderId,

      order: room.order
        ? {
            id: room.order.id,
            order_code: room.order.order_code,
            status: room.order.status,
            receiver_name: room.order.receiver_name,
            receiver_phone: room.order.receiver_phone,
            shipping_address: room.order.shipping_address,
            total_amount: room.order.total_amount,
            delivery_price: room.order.delivery_price,
            payment_method_id: room.order.payment_method_id,
            delivery_method_id: room.order.delivery_method_id,

            payment_method: room.order.payment_method
              ? {
                  id: room.order.payment_method.id,
                  name: room.order.payment_method.name,
                }
              : null,

            delivery_method: room.order.delivery_method
              ? {
                  id: room.order.delivery_method.id,
                  name: room.order.delivery_method.name,
                }
              : null,

            payments:
              room.order.payments?.map((payment) => ({
                id: payment.id,
                amount: payment.amount,
                status: payment.status,
                transaction_code: payment.transaction_code,
                payment_method_id: payment.payment_method_id,
                createdAt: payment.createdAt,
              })) || [],

            createdAt: room.order.createdAt,
          }
        : null,

      assignedStaffId: room.assignedStaffId,

      assignedStaff: room.assignedStaff
        ? {
            id: room.assignedStaff.id,
            name: room.assignedStaff.name,
            email: room.assignedStaff.email,
            avatar: room.assignedStaff.avatar,
            status: room.assignedStaff.status,
          }
        : null,

      createdAt: room.createdAt,
      updatedAt: room.updatedAt,
    };
  }

  /**
   * Serialize message response
   */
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
