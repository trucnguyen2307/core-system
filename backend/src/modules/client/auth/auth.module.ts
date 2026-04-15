import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller';
import { UsersModule } from 'src/modules/admin/users/user.module';
import { UserRefreshToken } from 'src/modules/admin/refresh-token/user_refresh-token.entity';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategires/jwt.strategry';
import { User } from 'src/modules/admin/users/user.entity';
import { Staff } from 'src/modules/admin/staffs/staffs.entity';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({}),
    TypeOrmModule.forFeature([UserRefreshToken, User, Staff]),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService],
})
export class AuthModule {}
