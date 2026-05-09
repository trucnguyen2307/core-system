import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiQuery,
  ApiTags,
  ApiOperation,
} from '@nestjs/swagger';

import { ChatService } from './chat.service';

import { Permissions } from 'src/common/decorators/permission.decorator';

import { PermissionGuard } from 'src/common/guard/admin/permission.guard';
import { JwtAdminAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-admin.guard';

import { ChatRoomStatus } from 'src/common/enums/chat-room-status.enum';

@ApiTags('Admin Chat')
@ApiBearerAuth()
@UseGuards(JwtAdminAuthGuard, PermissionGuard)
@Controller('admin/chat')
export class AdminChatController {
  constructor(private readonly chatService: ChatService) {}

  /**
   * Get all chat rooms with filters and pagination
   */
  @Permissions('CHAT_ACCESS')
  @Get('rooms')
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
  })
  @ApiQuery({
    name: 'status',
    required: false,
    type: String,
  })
  @ApiQuery({
    name: 'type',
    required: false,
    type: String,
  })
  @ApiQuery({
    name: 'assignedStaffId',
    required: false,
    type: String,
  })
  async getAllRooms(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('type') type?: string,
    @Query('assignedStaffId') assignedStaffId?: string,
  ) {
    return this.chatService.paginateRooms(page, limit, search, {
      status,
      type,
      assignedStaffId,
    });
  }

  /**
   * Get room messages with cursor pagination
   */
  @Permissions('CHAT_ACCESS')
  @Get('rooms/:roomId/messages')
  @ApiQuery({
    name: 'cursor',
    required: false,
    type: String,
  })
  async getRoomMessages(
    @Param('roomId') roomId: string,
    @Query('cursor') cursor?: string,
  ) {
    return this.chatService.getMessages(roomId, cursor);
  }

  /**
   * Assign current staff to chat room
   */
  @Permissions('CHAT_ACCESS')
  @Post('rooms/:roomId/claim')
  @ApiOperation({
    summary: 'Assign current staff to chat room',
  })
  async claimRoom(@Param('roomId') roomId: string, @Req() req: any) {
    return this.chatService.claimRoom(roomId, {
      id: req.user.id,
      name: req.user.fullName || req.user.name,
    });
  }

  /**
   * Send message to chat room
   */
  @Permissions('CHAT_ACCESS')
  @Post('rooms/:roomId/messages')
  @ApiOperation({
    summary: 'Send message to chat room',
  })
  async sendMessage(
    @Param('roomId') roomId: string,
    @Body('content') content: string,
    @Req() req: any,
  ) {
    return this.chatService.sendMessage(
      roomId,
      {
        id: req.user.id,
        name: req.user.fullName || req.user.name,
        type: req.user.type || 'admin',
        permissions: req.user.permissions || [],
      },
      content,
    );
  }

  /**
   * Update chat room status
   */
  @Permissions('CHAT_ACCESS')
  @Patch('rooms/:roomId/status')
  @ApiOperation({
    summary: 'Update chat room status',
  })
  async updateRoomStatus(
    @Param('roomId') roomId: string,
    @Body('status') status: ChatRoomStatus,
  ) {
    return this.chatService.updateRoomStatus(roomId, status);
  }

  /**
   * Block chat room
   */
  @Permissions('CHAT_ACCESS')
  @Patch('rooms/:roomId/block')
  @ApiOperation({
    summary: 'Block chat room',
  })
  async blockRoom(@Param('roomId') roomId: string) {
    return this.chatService.blockRoom(roomId);
  }
}
