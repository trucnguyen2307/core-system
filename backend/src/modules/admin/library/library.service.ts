import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { existsSync } from 'fs';
import { readdir, stat, unlink } from 'fs/promises';
import { extname, join, relative, resolve } from 'path';
import { Repository } from 'typeorm';
import { ProductImage } from '../product-images/entities/product-image.entity';
import { Product } from '../products/entities/product.entity';
import { LibraryImage } from './library.types';
import { getBackendUrl } from 'src/common/helpers/base-url.helper';

@Injectable()
export class LibraryService {
  private readonly uploadsRoot = resolve(process.cwd(), 'uploads');
  private readonly imageExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);

  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(ProductImage)
    private readonly productImageRepo: Repository<ProductImage>,
  ) {}

  async findAll(
    baseUrl: string,
    query: {
      page?: number | string;
      limit?: number | string;
      search?: string;
      folder?: string;
    } = {},
  ): Promise<{
    data: LibraryImage[];
    meta: { total: number; page: number; limit: number; totalPages: number };
    folders: string[];
    totalSize: number;
  }> {
    if (!existsSync(this.uploadsRoot)) {
      return {
        data: [],
        meta: { total: 0, page: 1, limit: 8, totalPages: 0 },
        folders: [],
        totalSize: 0,
      };
    }

    const page = this.parsePositiveInteger(query.page, 1);
    const limit = this.parsePositiveInteger(query.limit, 8, 100);
    const search = query.search?.trim().toLowerCase();
    const folder = query.folder?.trim();

    const images = (await this.scanDirectory(this.uploadsRoot, baseUrl)).sort(
      (a, b) => new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime(),
    );
    const folders = Array.from(new Set(images.map((image) => image.folder || 'root'))).sort();
    const totalSize = images.reduce((sum, image) => sum + image.size, 0);

    const filteredImages = images.filter((image) => {
      const matchesFolder = !folder || folder === 'all' || image.folder === folder;
      const matchesSearch =
        !search ||
        image.name.toLowerCase().includes(search) ||
        image.path.toLowerCase().includes(search) ||
        image.extension.toLowerCase().includes(search);

      return matchesFolder && matchesSearch;
    });

    const total = filteredImages.length;
    const totalPages = Math.ceil(total / limit);
    const start = (page - 1) * limit;

    return {
      data: filteredImages.slice(start, start + limit),
      meta: {
        total,
        page,
        limit,
        totalPages,
      },
      folders,
      totalSize,
    };
  }

  async remove(filePath: string): Promise<{ deleted: boolean }> {
    const absolutePath = this.resolveUploadPath(filePath);
    const normalizedPath = this.normalizeStoredUploadPath(filePath);

    if (!existsSync(absolutePath)) {
      await this.removeProductImageReferences(normalizedPath);
      return { deleted: false };
    }

    const fileStat = await stat(absolutePath);
    if (!fileStat.isFile()) {
      throw new BadRequestException('Path is not a file');
    }

    await unlink(absolutePath);
    await this.removeProductImageReferences(normalizedPath);

    return { deleted: true };
  }

  private async removeProductImageReferences(imagePath: string): Promise<void> {
    const variants = this.getPathVariants(imagePath);
    const pathWithoutLeadingSlash = imagePath.replace(/^\/+/, '');
    const pathWithoutUploads = pathWithoutLeadingSlash.replace(/^uploads\//, '');

    await this.productRepo
      .createQueryBuilder()
      .update(Product)
      .set({ image_url: null })
      .where('image_url IN (:...variants)', { variants })
      .orWhere('image_url LIKE :uploadUrlSuffix', {
        uploadUrlSuffix: `%/${pathWithoutLeadingSlash}`,
      })
      .orWhere('image_url LIKE :assetUrlSuffix', {
        assetUrlSuffix: `%/${pathWithoutUploads}`,
      })
      .execute();

    await this.productImageRepo
      .createQueryBuilder()
      .delete()
      .from(ProductImage)
      .where('image_url IN (:...variants)', { variants })
      .orWhere('image_url LIKE :uploadUrlSuffix', {
        uploadUrlSuffix: `%/${pathWithoutLeadingSlash}`,
      })
      .orWhere('image_url LIKE :assetUrlSuffix', {
        assetUrlSuffix: `%/${pathWithoutUploads}`,
      })
      .execute();
  }

  private async scanDirectory(directory: string, baseUrl: string): Promise<LibraryImage[]> {
    const entries = await readdir(directory, { withFileTypes: true });
    const images: LibraryImage[] = [];

    for (const entry of entries) {
      const absolutePath = join(directory, entry.name);

      if (entry.isDirectory()) {
        images.push(...(await this.scanDirectory(absolutePath, baseUrl)));
        continue;
      }

      if (!entry.isFile()) continue;

      const extension = extname(entry.name).toLowerCase();
      if (!this.imageExtensions.has(extension)) continue;

      const fileStat = await stat(absolutePath);
      const normalizedPath = relative(this.uploadsRoot, absolutePath).replace(/\\/g, '/');
      const folder = normalizedPath.includes('/')
        ? normalizedPath.split('/').slice(0, -1).join('/')
        : 'root';

      images.push({
        name: entry.name,
        path: `uploads/${normalizedPath}`,
        url: `${baseUrl}/uploads/${normalizedPath}`,
        folder,
        extension: extension.replace('.', ''),
        size: fileStat.size,
        modifiedAt: fileStat.mtime.toISOString(),
      });
    }

    return images;
  }

  private resolveUploadPath(filePath: string): string {
    if (!filePath) {
      throw new BadRequestException('Image path is required');
    }

    const cleanPath = filePath
      .replace(/^https?:\/\/[^/]+/i, '')
      .replace(/^\/+/, '')
      .replace(/^uploads[\\/]/, '');

    const absolutePath = resolve(this.uploadsRoot, cleanPath);
    if (!absolutePath.startsWith(this.uploadsRoot)) {
      throw new BadRequestException('Invalid image path');
    }

    return absolutePath;
  }

  private normalizeStoredUploadPath(filePath: string): string {
    const cleanPath = filePath
      .replace(/^https?:\/\/[^/]+/i, '')
      .replace(/^\/+/, '')
      .replace(/\\/g, '/');

    return cleanPath.startsWith('uploads/') ? cleanPath : `uploads/${cleanPath}`;
  }

  private getPathVariants(imagePath: string): string[] {
    const pathWithoutLeadingSlash = imagePath.replace(/^\/+/, '');
    const pathWithoutUploads = pathWithoutLeadingSlash.replace(/^uploads\//, '');

    return Array.from(
      new Set([
        pathWithoutLeadingSlash,
        `/${pathWithoutLeadingSlash}`,
        pathWithoutUploads,
        `/${pathWithoutUploads}`,
        `${getBackendUrl()}/${pathWithoutLeadingSlash}`,
      ]),
    );
  }

  private parsePositiveInteger(
    value: number | string | undefined,
    fallback: number,
    max = 1000,
  ): number {
    const parsed = Number(value);
    if (!Number.isInteger(parsed) || parsed < 1) {
      return fallback;
    }
    return Math.min(parsed, max);
  }
}
