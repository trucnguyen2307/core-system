import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Permissions } from 'src/common/decorators/permission.decorator';
import { PermissionGuard } from 'src/common/guard/admin/permission.guard';
import { JwtAdminAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-admin.guard';
import { ChatService } from './chat.service';

@ApiTags('Admin Chat')
@ApiBearerAuth()
@UseGuards(JwtAdminAuthGuard, PermissionGuard)
@Controller('admin/chat')
export class AdminChatController {
  constructor(private readonly chatService: ChatService) {}

  @Permissions('CHAT_ACCESS')
  @Get('rooms')
  async getAllRooms() {
    return this.chatService.getAllRooms();
  }

  @Permissions('CHAT_ACCESS')
  @Get('rooms/:roomId/messages')
  @ApiQuery({ name: 'cursor', required: false, type: String })
  async getRoomMessages(
    @Param('roomId') roomId: string,
    @Query('cursor') cursor?: string,
  ) {
    return this.chatService.getMessages(roomId, cursor);
  }
}

