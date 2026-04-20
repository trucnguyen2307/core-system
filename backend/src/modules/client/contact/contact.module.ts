import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContactEntity } from './entities/contact.entity';
import { ContactService } from './contact.service';
import { ContactController } from './contact.controller';

@Module({
  imports: [
    // Đăng ký Entity để TypeORM biết đường tạo bảng và sử dụng Repository
    TypeOrmModule.forFeature([ContactEntity])
  ],
  controllers: [ContactController],
  providers: [ContactService],
  // Xuất Service ra nếu sau này anh cần dùng ở các module khác
  exports: [ContactService] 
})
export class ContactModule {}