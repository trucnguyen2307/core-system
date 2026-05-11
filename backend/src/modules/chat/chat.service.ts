import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Brackets, IsNull } from 'typeorm';

import { ChatRoom } from './entities/chat-room.entity';
import { ChatMessage } from './entities/chat-message.entity';

import { ChatRoomStatus } from 'src/common/enums/chat-room-status.enum';
import { SenderRole } from 'src/common/enums/sender-role.enum';

import { SocketService } from 'src/modules/socket/socket.service';
import { SocketEvents } from 'src/modules/socket/socket.type';

const MESSAGE_LIMIT = 20;

const ROOM_RELATIONS = [
  'customer',
  'order',
  'order.order_items',
  'order.order_items.product',
  'assignedStaff',
];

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
   * Delegates message handling based on the sender's role resolved from request context
   */
  async sendMessage(
    roomId: string,
    sender: { id: string; name: string; type: string; permissions?: string[] },
    content: string,
  ): Promise<ChatMessage> {
    const senderRole = this.resolveSenderRole(sender);

    if (senderRole === SenderRole.CUSTOMER) {
      return this.clientSendMessages(roomId, sender, content);
    }

    return this.staffSendMessages(roomId, sender, content, senderRole);
  }

  /**
   * Manages staff and admin messages with logic for automatic room claiming and permission validation
   */
  async staffSendMessages(
    roomId: string,
    sender: { id: string; name: string; type: string },
    content: string,
    role: SenderRole,
  ): Promise<ChatMessage> {
    return await this.roomRepo.manager.transaction(async (manager) => {
      const room = await manager.findOne(ChatRoom, {
        where: { id: roomId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!room) {
        throw new NotFoundException('Chat room not found');
      }

      if (room.blocked) {
        throw new ForbiddenException(
          'This chat has been blocked by the administrator',
        );
      }

      let isNewClaim = false;

      const normalizedType = sender.type?.toLowerCase();

      if (normalizedType === 'staff') {
        if (room.assignedStaffId && room.assignedStaffId !== sender.id) {
          throw new ForbiddenException(
            'This room is already handled by another staff',
          );
        }

        if (!room.assignedStaffId) {
          room.assignedStaffId = sender.id;
          isNewClaim = true;
        }
      }

      const message = manager.create(ChatMessage, {
        roomId,
        senderId: sender.id,
        senderName: sender.name,
        senderRole: role,
        content: content.trim(),
      });

      const savedMessage = await manager.save(message);

      room.updatedAt = new Date();

      await manager.save(room);

      if (isNewClaim) {
        const roomWithInfo = await manager.findOne(ChatRoom, {
          where: { id: roomId },
          relations: ROOM_RELATIONS,
        });

        this.socketService.emitToModule(
          'adminchat',
          SocketEvents.CHAT_ROOM_CLAIMED,
          this.serializeRoom(roomWithInfo),
        );
      }

      this.broadcastMessage(roomId, savedMessage);

      return savedMessage;
    });
  }

  /**
   * Processes client messages and ensures the sender owns the chat room
   */
  async clientSendMessages(
    roomId: string,
    sender: { id: string; name: string },
    content: string,
  ): Promise<ChatMessage> {
    const room = await this.roomRepo.findOne({
      where: { id: roomId },
    });

    if (!room) {
      throw new NotFoundException('Chat room not found');
    }

    if (room.blocked) {
      throw new ForbiddenException(
        'This chat has been blocked by the administrator',
      );
    }

    if (room.customerId !== sender.id) {
      throw new ForbiddenException('Unauthorized access to this room');
    }

    const message = this.messageRepo.create({
      roomId,
      senderId: sender.id,
      senderName: sender.name,
      senderRole: SenderRole.CUSTOMER,
      content: content.trim(),
    });

    const saved = await this.messageRepo.save(message);

    room.updatedAt = new Date();

    await this.roomRepo.save(room);

    this.broadcastMessage(roomId, saved);

    return saved;
  }

  /**
   * Emits message events via sockets to the room and administrative oversight module
   */
  private async broadcastMessage(
    roomId: string,
    message: ChatMessage,
  ): Promise<void> {
    const payload = this.serializeMessage(message);

    const room = await this.roomRepo.findOne({
      where: { id: roomId },
      relations: ROOM_RELATIONS,
    });

    if (!room) {
      return;
    }

    this.socketService.emitToUser(
      room.customerId,
      SocketEvents.CHAT_MESSAGE,
      payload,
    );

    if (room.assignedStaffId) {
      this.socketService.emitToUser(
        room.assignedStaffId,
        SocketEvents.CHAT_MESSAGE,
        payload,
      );
    }

    this.socketService.emitToModule(
      'adminchat',
      SocketEvents.CHAT_MESSAGE,
      payload,
    );
  }

  /**
   * Assigns a staff member to a chat room using a pessimistic write lock to handle concurrent claims
   */
  async claimRoom(
    roomId: string,
    staff: { id: string; name: string },
  ): Promise<ChatRoom> {
    return this.roomRepo.manager.transaction(async (manager) => {
      const room = await manager.findOne(ChatRoom, {
        where: { id: roomId },
        relations: ROOM_RELATIONS,
        lock: { mode: 'pessimistic_write' },
      });

      if (!room) {
        throw new NotFoundException('Chat room not found');
      }

      if (room.blocked) {
        throw new BadRequestException(
          'This chat has been blocked by the administrator',
        );
      }

      if (room.assignedStaffId) {
        throw new BadRequestException('Room already claimed by another staff');
      }

      room.assignedStaffId = staff.id;

      const saved = await manager.save(room);

      const payload = this.serializeRoom(saved);

      this.socketService.emitToModule(
        'adminchat',
        SocketEvents.CHAT_ROOM_CLAIMED,
        payload,
      );

      this.socketService.emitToUser(
        saved.customerId,
        SocketEvents.CHAT_ROOM_UPDATED,
        payload,
      );

      return saved;
    });
  }

  async createGeneralRoom(customerId: string): Promise<ChatRoom> {
    return this.findOrCreateRoom({
      customerId,
      type: 'GENERAL',
    });
  }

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
   * Retrieves or creates a chat room based on customer and context (General or Order)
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
      if (!payload.orderId) {
        throw new BadRequestException('Order ID is required');
      }

      where.orderId = payload.orderId;
    } else {
      where.orderId = IsNull();
    }

    let room = await this.roomRepo.findOne({
      where,
      relations: ROOM_RELATIONS,
    });

    if (room) {
      if (!room.blocked) {
        room.status = ChatRoomStatus.ONLINE;

        const updatedRoom = await this.roomRepo.save(room);

        const fullRoom = await this.roomRepo.findOne({
          where: { id: updatedRoom.id },
          relations: ROOM_RELATIONS,
        });

        this.broadcastRoomUpdate(fullRoom, SocketEvents.CHAT_ROOM_UPDATED);

        return fullRoom;
      }

      return room;
    }

    try {
      const created = this.roomRepo.create({
        customerId: payload.customerId,
        type: payload.type,
        orderId: payload.orderId || null,
        status: ChatRoomStatus.ONLINE,
        blocked: false,
      });

      const saved = await this.roomRepo.save(created);

      const roomWithRelations = await this.roomRepo.findOne({
        where: { id: saved.id },
        relations: ROOM_RELATIONS,
      });

      this.socketService.emitToModule(
        'adminchat',
        SocketEvents.CHAT_ROOM_NEW,
        this.serializeRoom(roomWithRelations),
      );

      return roomWithRelations;
    } catch (error) {
      if (
        error.code === 'ER_DUP_ENTRY' ||
        error.errno === 1062 ||
        error.code === '23505'
      ) {
        return await this.roomRepo.findOne({
          where,
          relations: ROOM_RELATIONS,
        });
      }

      throw error;
    }
  }

  /**
   * Retrieves historical messages for a room with support for cursor-based pagination
   */
  async getMessages(roomId: string, cursor?: string) {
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
      .take(MESSAGE_LIMIT + 1)
      .getMany();

    const hasMore = messages.length > MESSAGE_LIMIT;

    const finalMessages = hasMore ? messages.slice(0, MESSAGE_LIMIT) : messages;

    return {
      data: finalMessages
        .reverse()
        .map((message) => this.serializeMessage(message)),

      nextCursor: hasMore
        ? finalMessages[finalMessages.length - 1].createdAt
        : null,

      hasMore,
    };
  }
  /**
   * Updates the lifecycle status of a chat room
   */
  async updateRoomStatus(
    roomId: string,
    status: ChatRoomStatus,
  ): Promise<ChatRoom> {
    const room = await this.roomRepo.findOne({
      where: { id: roomId },
      relations: ROOM_RELATIONS,
    });

    if (!room) {
      throw new NotFoundException('Chat room not found');
    }

    room.status = status;

    await this.roomRepo.save(room);

    const fullRoom = await this.roomRepo.findOne({
      where: { id: roomId },
      relations: ROOM_RELATIONS,
    });

    this.broadcastRoomUpdate(fullRoom, SocketEvents.CHAT_ROOM_UPDATED);

    return fullRoom;
  }

  /**
   * Switches a general chat room to online status
   */
  async setRoomOnline(customerId: string): Promise<void> {
    const room = await this.roomRepo.findOne({
      where: { customerId, type: 'GENERAL' },
    });

    if (!room) {
      return;
    }

    room.status = ChatRoomStatus.ONLINE;

    const saved = await this.roomRepo.save(room);

    this.broadcastRoomUpdate(saved, SocketEvents.CHAT_ROOM_UPDATED);
  }

  /**
   * Switches a general chat room to offline status
   */
  async setRoomOffline(customerId: string): Promise<void> {
    const room = await this.roomRepo.findOne({
      where: { customerId, type: 'GENERAL' },
    });

    if (!room) {
      return;
    }

    room.status = ChatRoomStatus.OFFLINE;

    const saved = await this.roomRepo.save(room);

    this.broadcastRoomUpdate(saved, SocketEvents.CHAT_ROOM_UPDATED);
  }

  /**
   * Transitions a chat room to the blocked state
   */
  async blockRoom(roomId: string, blocked: boolean): Promise<ChatRoom> {
    const room = await this.roomRepo.findOne({
      where: { id: roomId },
      relations: ROOM_RELATIONS,
    });

    if (!room) {
      throw new NotFoundException('Chat room not found');
    }

    room.blocked = blocked;

    const saved = await this.roomRepo.save(room);

    this.broadcastRoomUpdate(saved, SocketEvents.CHAT_ROOM_UPDATED);

    return saved;
  }

  /**
   * Removes blocked state from a chat room
   */
  async unblockRoom(roomId: string): Promise<ChatRoom> {
    const room = await this.roomRepo.findOne({
      where: { id: roomId },
      relations: ROOM_RELATIONS,
    });

    if (!room) {
      throw new NotFoundException('Chat room not found');
    }

    room.blocked = false;

    const saved = await this.roomRepo.save(room);

    this.broadcastRoomUpdate(saved, SocketEvents.CHAT_ROOM_UPDATED);

    return saved;
  }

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
      .leftJoinAndSelect('room.order', 'roomOrder')
      .leftJoinAndSelect('roomOrder.order_items', 'orderItems')
      .leftJoinAndSelect('orderItems.product', 'product')
      .leftJoinAndSelect('room.assignedStaff', 'staff')
      .leftJoinAndMapOne(
        'room.lastMessage',
        ChatMessage,
        'lastMessage',
        `
          lastMessage.id = (
            SELECT msg.id
            FROM chat_messages msg
            WHERE msg.room_id = room.id
            ORDER BY msg.created_at DESC
            LIMIT 1
          )
        `,
      );

    if (filters.customerId) {
      query.andWhere('room.customerId = :customerId', {
        customerId: filters.customerId,
      });
    }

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

    if (typeof filters.blocked === 'boolean') {
      query.andWhere('room.blocked = :blocked', {
        blocked: filters.blocked,
      });
    }

    if (search) {
      query.andWhere(
        new Brackets((qb) => {
          qb.where('LOWER(customer.fullName) LIKE LOWER(:search)', {
            search: `%${search}%`,
          }).orWhere('LOWER(roomOrder.order_code) LIKE LOWER(:search)', {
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
   * Resolves the SenderRole enum from the raw identity properties
   */
  private resolveSenderRole(sender: any): SenderRole {
    if (sender.type === 'admin') {
      return SenderRole.ADMIN;
    }

    if (
      sender.type === 'STAFF' ||
      sender.permissions?.includes('CHAT_ACCESS')
    ) {
      return SenderRole.STAFF;
    }

    return SenderRole.CUSTOMER;
  }

  /**
   * Broadcast room update event to relevant modules and users
   */
  private broadcastRoomUpdate(room: ChatRoom, event: SocketEvents): void {
    const payload = this.serializeRoom(room);

    this.socketService.emitToModule('adminchat', event, payload);

    this.socketService.emitToUser(room.customerId, event, payload);
  }

  /**
   * Serialize room response
   */
  private serializeRoom(room: any) {
    return {
      id: room.id,
      type: room.type,
      status: room.status,
      blocked: room.blocked,

      lastMessage: room.lastMessage
        ? {
            id: room.lastMessage.id,
            roomId: room.lastMessage.roomId,
            senderId: room.lastMessage.senderId,
            senderName: room.lastMessage.senderName,
            senderRole: room.lastMessage.senderRole,
            content: room.lastMessage.content,
            createdAt: room.lastMessage.createdAt,
          }
        : null,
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
            order_items:
              room.order.order_items?.map((item) => ({
                id: item.id,
                quantity: item.quantity,
                price: item.price,
                product: item.product
                  ? {
                      id: item.product.id,
                      name: item.product.name,
                      image_url: item.product.image_url,
                    }
                  : null,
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

  async getMyRooms(customerId: string, page = 1, limit = 10, search?: string) {
    return this.paginateRooms(page, limit, search, { customerId });
  }

  async initClientRoom(
    customerId: string,
    type: string,
    orderId?: string,
  ): Promise<any> {
    const room = await this.findOrCreateRoom({
      customerId,
      type,
      orderId,
    });

    return this.serializeRoom(room);
  }

  async getClientMessages(roomId: string, customerId: string, cursor?: string) {
    const room = await this.roomRepo.findOne({
      where: { id: roomId },
    });

    if (!room) {
      throw new NotFoundException('Chat room not found');
    }

    if (room.customerId !== customerId) {
      throw new ForbiddenException('Unauthorized access to this chat room');
    }

    return this.getMessages(roomId, cursor);
  }

  async clientSendMessage(
    roomId: string,
    customerId: string,
    customerName: string,
    content: string,
  ) {
    return this.clientSendMessages(
      roomId,
      {
        id: customerId,
        name: customerName,
      },
      content,
    );
  }
}
