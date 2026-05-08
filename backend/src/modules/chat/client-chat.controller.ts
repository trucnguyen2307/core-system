import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { JwtUserAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-client.guard';
import { ChatService } from './chat.service';

@ApiTags('Client Chat')
@Controller('chat')
export class ClientChatController {
  constructor(private readonly chatService: ChatService) {}

  @ApiBearerAuth()
  @UseGuards(JwtUserAuthGuard)
  @Get('my-room')
  @ApiQuery({ name: 'type', required: false, type: String })
  @ApiQuery({ name: 'orderId', required: false, type: String })
  async getMyRoom(
    @Req() req: any,
    @Query('type') type: string = 'GENERAL',
    @Query('orderId') orderId?: string,
  ) {
    return this.chatService.openRoom(
      { id: String(req.user.id) },
      type,
      orderId,
    );
  }

  @ApiBearerAuth()
  @UseGuards(JwtUserAuthGuard)
  @Get('my-room/messages')
  @ApiQuery({ name: 'type', required: false, type: String })
  @ApiQuery({ name: 'orderId', required: false, type: String })
  @ApiQuery({ name: 'cursor', required: false, type: String })
  async getMyRoomMessages(
    @Req() req: any,
    @Query('type') type: string = 'GENERAL',
    @Query('orderId') orderId?: string,
    @Query('cursor') cursor?: string,
  ) {
    const room = await this.chatService.openRoom(
      { id: String(req.user.id) },
      type,
      orderId,
    );
    return this.chatService.getMessages(room.id, cursor);
  }
}
