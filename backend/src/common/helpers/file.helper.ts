
import { extname } from 'path';

export class FileHelper {
  static cleanFileName(originalName: string): string {
    const fileExtName = extname(originalName);
    const fileName = originalName.replace(fileExtName, '');
    
    // Logic: Chuyển tiếng Việt có dấu thành không dấu, xóa ký tự đặc biệt, thay khoảng cách bằng dấu gạch ngang
    return fileName
      .normalize('NFD')                     // Tách dấu khỏi chữ cái
      .replace(/[\u0300-\u036f]/g, '')      // Xóa các dấu
      .replace(/[đĐ]/g, 'd')                // Xử lý chữ đ
      .replace(/[^a-zA-Z0-9]/g, '-')        // Thay ký tự đặc biệt bằng -
      .replace(/-+/g, '-')                  // Tránh nhiều dấu -- liên tiếp
      .toLowerCase() + fileExtName;
  }
}