import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { writeFileSync, mkdirSync, existsSync, unlinkSync } from 'fs';
import { join } from 'path';
import { FileFormatter } from 'src/common/helpers/file-formatter.helper';

export class FileSizeLimitException extends BadRequestException {
  constructor() {
    super('File size exceeds the 4MB limit');
  }
}

export class FileTypeException extends BadRequestException {
  constructor() {
    super('Only jpg, png, webp images are allowed');
  }
}

export class FileStorageException extends InternalServerErrorException {
  constructor() {
    super('Could not handle file operation on disk');
  }
}

@Injectable()
export class UploadImageService {
  private readonly ROOT_PATH = 'uploads';

  async upload(file: Express.Multer.File, subFolder: string): Promise<string> {
    if (!FileFormatter.isValidSize(file.size)) {
      throw new FileSizeLimitException();
    }

    if (!FileFormatter.isValidImageType(file.mimetype)) {
      throw new FileTypeException();
    }

    const targetDir = join(process.cwd(), this.ROOT_PATH, subFolder);

    if (!existsSync(targetDir)) {
      mkdirSync(targetDir, { recursive: true });
    }

    const safeName = FileFormatter.formatSafeName(file.originalname);
    const uniqueFileName = `${Date.now()}-${safeName}`;
    const fullPath = join(targetDir, uniqueFileName);

    writeFileSync(fullPath, file.buffer);

    return join(this.ROOT_PATH, subFolder, uniqueFileName).replace(/\\/g, '/');
  }

  public deleteFile(filePath: string): void {
    try {
      if (!filePath) return;

      let cleanPath = filePath;

      if (cleanPath.startsWith('http')) {
        cleanPath = new URL(cleanPath).pathname;
      }

      cleanPath = cleanPath.replace(/^\/+/, '');

      const absolutePath = join(process.cwd(), cleanPath);

      if (existsSync(absolutePath)) {
        unlinkSync(absolutePath);
      }
    } catch (err) {
      console.error('Delete file failed:', err);
    }
  }
}
