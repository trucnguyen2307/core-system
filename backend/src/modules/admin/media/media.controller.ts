import { 
  Controller, 
  Post, 
  UseInterceptors, 
  UploadedFile, 
  Query 
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { MediaService } from './media.service';
import { diskStorage } from 'multer';
import { extname } from 'path';
import * as fs from 'fs'; // Thêm import thư viện fs để xử lý file/folder
import { FileHelper } from 'src/common/helpers/file.helper'; // Import Helper ní vừa tạo
@Controller('admin/media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (req, file, cb) => {
          // Lấy folder từ query string, ví dụ: /upload?folder=product
          const folder = req.query.folder || 'misc'; 
          const path = `./uploads/${folder}`;
          
          // Tạo folder nếu chưa có
          if (!fs.existsSync(path)) {
            fs.mkdirSync(path, { recursive: true });
          }
          cb(null, path);
        },
        filename: (req, file, cb) => {
          // GỌI HELPER ĐỂ CLEAN TÊN FILE Ở ĐÂY
          const cleanName = FileHelper.cleanFileName(file.originalname);
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${uniqueSuffix}-${cleanName}`);
        },
      }),
    }),
  )
  async uploadFile(@UploadedFile() file: Express.Multer.File, @Query('folder') folder: string) {
    return await this.mediaService.handleUpload(file, folder);
  }
}