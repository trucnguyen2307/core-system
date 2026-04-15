import { Module } from '@nestjs/common';
import { MediaController } from './media.controller';
import { MediaService } from './media.service';

@Module({
  controllers: [MediaController],
  providers: [MediaService], // Đăng ký service ở đây
  exports: [MediaService],   // Export để các module khác (như Product) có thể dùng hàm xóa file
})
export class MediaModule {}