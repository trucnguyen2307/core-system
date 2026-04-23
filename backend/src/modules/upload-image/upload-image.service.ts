import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { writeFile } from 'fs/promises';
import { mkdirSync, existsSync, unlinkSync } from 'fs';
import { extname, join } from 'path';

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

  /**
   * Upload a single image file to the server with validation and unique naming
   */
  async upload(file: Express.Multer.File, subFolder: string): Promise<string> {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    if (file.size > 4 * 1024 * 1024) {
      throw new FileSizeLimitException();
    }

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      throw new FileTypeException();
    }

    const targetDir = join(process.cwd(), this.ROOT_PATH, subFolder);

    if (!existsSync(targetDir)) {
      mkdirSync(targetDir, { recursive: true });
    }

    const ext = extname(file.originalname);
    const uniqueFileName = `${Date.now()}-${Math.random()
      .toString(36)
      .substring(2)}${ext}`;

    const fullPath = join(targetDir, uniqueFileName);

    try {
      await writeFile(fullPath, file.buffer);
    } catch (err) {
      throw new FileStorageException();
    }

    return join(this.ROOT_PATH, subFolder, uniqueFileName).replace(/\\/g, '/');
  }

  /**
   * Delete a file from the server safely by validating its path
   */
  deleteFile(filePath: string): void {
    try {
      if (!filePath) return;

      let cleanPath = filePath;

      if (cleanPath.startsWith('http')) {
        cleanPath = new URL(cleanPath).pathname;
      }

      cleanPath = cleanPath.replace(/^\/+/, '');

      if (!cleanPath.startsWith(this.ROOT_PATH)) return;

      const absolutePath = join(process.cwd(), cleanPath);

      if (existsSync(absolutePath)) {
        unlinkSync(absolutePath);
      }
    } catch (err) {
      console.error('Delete file failed:', err);
    }
  }
}
