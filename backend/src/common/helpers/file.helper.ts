import { extname } from 'path';

export class FileHelper {
  static cleanFileName(originalName: string): string {
    const fileExtName = extname(originalName);
    const fileName = originalName.replace(fileExtName, '');

    return (
      fileName
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[đĐ]/g, 'd')
        .replace(/[^a-zA-Z0-9]/g, '-')
        .replace(/-+/g, '-')
        .toLowerCase() + fileExtName
    );
  }
}
