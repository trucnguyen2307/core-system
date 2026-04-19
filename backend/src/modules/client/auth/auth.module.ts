import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller';
import { UserRefreshToken } from 'src/modules/admin/refresh-token/user_refresh-token.entity';
import { AuthService } from './auth.service';

import { User } from 'src/modules/admin/users/user.entity';
import { Staff } from 'src/modules/admin/staffs/staffs.entity';
import { JwtUserStrategy } from './strategires/jwt.strategry';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({}),
    TypeOrmModule.forFeature([UserRefreshToken, User, Staff]),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtUserStrategy],
  exports: [AuthService],
})
export class AuthModule {}
