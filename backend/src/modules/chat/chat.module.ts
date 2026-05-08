import { Module } from '@nestjs/common';
import { ChatRoom } from './entities/chat-room.entity';
import { ChatMessage } from './entities/chat-message.entity';
import { ChatService } from './chat.service';
import { ClientChatController } from './client-chat.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SocketModule } from '../socket/socket.module';
import { ChatGateway } from './chat.gateway';
import { AdminChatController } from './admin-chat.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ChatMessage, ChatRoom]), SocketModule],
  controllers: [ClientChatController, AdminChatController],
  providers: [ChatService, ChatGateway],
  exports: [ChatService],
})
export class ChatModule {}
