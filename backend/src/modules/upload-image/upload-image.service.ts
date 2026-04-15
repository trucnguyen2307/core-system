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

export class FileStorageException extends InternalServerErrorException {
  constructor() {
    super('Could not handle file operation on disk');
  }
}

@Injectable()
export class UploadImageService {
  private readonly ROOT_PATH = 'uploads';

  async upload(
    file: Express.Multer.File,
    subFolder: string,
    oldFilePath?: string,
  ): Promise<string> {
    if (!FileFormatter.isValidSize(file.size)) {
      throw new BadRequestException('File size exceeds the 4MB limit');
    }

    if (oldFilePath) {
      this.deleteOldFile(oldFilePath);
    }

    const targetDir = join(process.cwd(), this.ROOT_PATH, subFolder);

    try {
      if (!existsSync(targetDir)) {
        mkdirSync(targetDir, { recursive: true });
      }

      const safeName = FileFormatter.formatSafeName(file.originalname);
      const uniqueFileName = `${Date.now()}-${safeName}`;
      const fullPath = join(targetDir, uniqueFileName);

      writeFileSync(fullPath, file.buffer);

      return join(this.ROOT_PATH, subFolder, uniqueFileName).replace(
        /\\/g,
        '/',
      );
    } catch (error) {
      throw new InternalServerErrorException('Failed to store file on disk');
    }
  }

  private deleteOldFile(relativeFilePath: string): void {
    try {
      const absolutePath = join(process.cwd(), relativeFilePath);
      if (existsSync(absolutePath)) {
        unlinkSync(absolutePath);
      }
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to delete existing file: ${relativeFilePath}`,
      );
    }
  }
}
