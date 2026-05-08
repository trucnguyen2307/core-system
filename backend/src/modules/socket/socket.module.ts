/* src/modules/socket/socket.module.ts */
import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule } from '@nestjs/config';
import { SocketGateway } from './socket.gateway';
import { SocketService } from './socket.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChatRoom } from '../chat/entities/chat-room.entity';

@Global()
@Module({
  imports: [JwtModule, ConfigModule, TypeOrmModule.forFeature([ChatRoom])],
  providers: [SocketGateway, SocketService],
  exports: [SocketService],
})
export class SocketModule {}
