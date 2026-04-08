import { Module } from '@nestjs/common';
import { AppConfigModule } from './config/app-config.module';
import { DatabaseModule } from './database/database.module';
import { AdminModule } from './modules/admin/admin.module';
import { ClientModule } from './modules/client/client.module';
import { ChatModule } from './socket/chat.module';
@Module({
  imports: [
    AppConfigModule,
    DatabaseModule,
    AdminModule,
    ClientModule,
    ChatModule,
  ],
})
export class AppModule {}
