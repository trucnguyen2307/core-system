// import { ChatModule } from './socket/chat.module';
import { Module } from '@nestjs/common';
import { AppConfigModule } from './config/app-config.module';
import { DatabaseModule } from './database/database.module';
import { AdminModule } from './modules/admin/admin.module';
import { ClientModule } from './modules/client/client.module';
<<<<<<< Updated upstream
=======
import { ChatModule } from './socket/chat.module';
import { ConfigModule } from '@nestjs/config';
>>>>>>> Stashed changes
@Module({
  imports: [
    AppConfigModule,
    DatabaseModule,
    AdminModule,
    ClientModule,
<<<<<<< Updated upstream
    // ChatModule,
=======
    ChatModule,
    ConfigModule.forRoot({ isGlobal: true }),
>>>>>>> Stashed changes
  ],
})
export class AppModule {}
