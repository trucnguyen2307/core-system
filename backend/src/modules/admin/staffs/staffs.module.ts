import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { StaffsController } from './staffs.controller';
import { Staff } from './staffs.entity';
import { StaffsService } from './staffs.service';

@Module({
  imports: [TypeOrmModule.forFeature([Staff]), AuthModule],
  providers: [StaffsService],
  controllers: [StaffsController],
  exports: [StaffsService],
})
export class StaffsModule {}
