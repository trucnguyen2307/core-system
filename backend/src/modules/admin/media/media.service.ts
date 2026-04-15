import { Injectable, BadRequestException } from '@nestjs/common';
import * as fs from 'fs';
import { join } from 'path';
@Injectable()
export class MediaService {
  async handleUpload(file: Express.Multer.File, folder: string = 'misc') {
    if (!file) {
      throw new BadRequestException('Tập tin không hợp lệ');
    }

    return {
      // URL lúc này sẽ là: /uploads/product/ten-file.jpg
      url: `/uploads/${folder}/${file.filename}`,
      fileName: file.filename,
    };
  }

  async deleteFile(fileName: string, folder: string = 'misc') {
    // Phải join đúng folder thì mới xóa được
    const filePath = join(process.cwd(), 'uploads', folder, fileName);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
}