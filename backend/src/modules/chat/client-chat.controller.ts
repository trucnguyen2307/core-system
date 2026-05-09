import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Req,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiQuery,
  ApiTags,
  ApiOperation,
} from '@nestjs/swagger';

import { ChatService } from './chat.service';

import { JwtUserAuthGuard } from 'src/common/guard/jwt-auth/jwt-auth-client.guard';

@ApiTags('Client Chat')
@ApiBearerAuth()
@UseGuards(JwtUserAuthGuard)
@Controller('chat')
export class ClientChatController {
  constructor(private readonly chatService: ChatService) {}

  /**
   * Get or create customer support room
   */
  @Get('general-room')
  @ApiOperation({
    summary: 'Get or create customer support room',
  })
  async getGeneralRoom(@Req() req: any) {
    return this.chatService.createGeneralRoom(req.user.id);
  }

  /**
   * Get or create order support room
   */
  @Get('order-room')
  @ApiOperation({
    summary: 'Get or create order support room',
  })
  @ApiQuery({
    name: 'orderId',
    required: true,
    type: String,
  })
  async getOrderRoom(@Req() req: any, @Query('orderId') orderId: string) {
    if (!orderId) {
      throw new BadRequestException('Order ID is required');
    }

    return this.chatService.createOrderRoom(req.user.id, orderId);
  }

  /**
   * Get room messages with cursor pagination
   */
  @Get('messages')
  @ApiOperation({
    summary: 'Get room messages',
  })
  @ApiQuery({
    name: 'roomId',
    required: true,
    type: String,
  })
  @ApiQuery({
    name: 'cursor',
    required: false,
    type: String,
  })
  async getMessages(
    @Query('roomId') roomId: string,
    @Query('cursor') cursor?: string,
  ) {
    if (!roomId) {
      throw new BadRequestException('Room ID is required');
    }

    return this.chatService.getMessages(roomId, cursor);
  }

  /**
   * Send message to room
   */
  @Post('messages')
  @ApiOperation({
    summary: 'Send message to room',
  })
  async sendMessage(
    @Req() req: any,
    @Body('roomId') roomId: string,
    @Body('content') content: string,
  ) {
    if (!roomId) {
      throw new BadRequestException('Room ID is required');
    }

    if (!content?.trim()) {
      throw new BadRequestException('Message content cannot be empty');
    }

    return this.chatService.sendMessage(
      roomId,
      {
        id: req.user.id,
        name: req.user.fullName || req.user.name || 'Customer',

        type: req.user.type || 'user',
      },
      content,
    );
  }
}
