import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Repository,
  FindOneOptions,
  FindManyOptions,
  FindOptionsWhere,
  ILike,
  Between,
  MoreThanOrEqual,
  LessThanOrEqual,
} from 'typeorm';
import { Product } from 'src/modules/admin/products/entities/product.entity';

export interface PaginateParams<T> {
  options?: FindManyOptions<T>;
  page?: number | string;
  limit?: number | string;
  search?: string;
  searchFields?: (keyof T)[];
  filters?: Record<string, any>;
  orderBy?: Partial<Record<keyof T, 'ASC' | 'DESC' | 'asc' | 'desc'>>[];
  minPrice?: number;
  maxPrice?: number;
}

@Injectable()
export class ClientProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  private readonly defaultClientConditions: FindOptionsWhere<Product> = {
    isActive: true,
  };

  async findOne(options: FindOneOptions<Product>): Promise<Product | null> {
    const where = {
      ...this.defaultClientConditions,
      ...(options.where as any),
    };
    return await this.productRepository.findOne({ ...options, where });
  }

  async find(options: FindManyOptions<Product> = {}): Promise<Product[]> {
    const where = {
      ...this.defaultClientConditions,
      ...(options.where as any),
    };
    return await this.productRepository.find({ ...options, where });
  }

  async paginate(params: PaginateParams<Product>): Promise<{
    data: Product[];
    meta: { total: number; page: number; limit: number; totalPages: number };
  }> {
    let {
      options = {},
      page = 1,
      limit = 10,
      search,
      searchFields = [],
      filters = {},
      orderBy,
      minPrice,
      maxPrice,
    } = params;

    page = Number(page);
    limit = Number(limit);

    if (!Number.isInteger(page) || page < 1) {
      throw new BadRequestException('Page must be a positive integer');
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 1000) {
      throw new BadRequestException('Limit must be between 1 and 1000');
    }

    if (!Number.isInteger(page) || page < 1) {
      throw new BadRequestException('Page must be a positive integer');
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 1000) {
      throw new BadRequestException('Limit must be between 1 and 1000');
    }

    let whereConditions: FindOptionsWhere<Product>[] = [];

    const filterCondition = this.applyFilters(filters);
    const searchConditions = this.applySearch(search, searchFields);
    const baseConditions: any = {
      ...this.defaultClientConditions,
      ...filterCondition,
      ...(options.where as any),
    };

    if (minPrice !== undefined && maxPrice !== undefined) {
      baseConditions.price = Between(minPrice, maxPrice);
    } else if (minPrice !== undefined) {
      baseConditions.price = MoreThanOrEqual(minPrice);
    } else if (maxPrice !== undefined) {
      baseConditions.price = LessThanOrEqual(maxPrice);
    }
    if (searchConditions) {
      whereConditions = searchConditions.map((s) => ({
        ...s,
        ...baseConditions,
      }));
    } else {
      whereConditions = [baseConditions];
    }

    options.where = whereConditions;

    let order: any = {};

    if (orderBy && orderBy.length > 0) {
      for (const item of orderBy) {
        for (const key in item) {
          order[key] = (item[key] as string).toUpperCase();
        }
      }
    } else {
      order['createdAt'] = 'DESC';
    }

    const [data, total] = await this.productRepository.findAndCount({
      ...options,
      order,
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  protected applyFilters(
    filters: Record<string, any>,
  ): FindOptionsWhere<Product> {
    const condition: any = {};

    Object.keys(filters).forEach((key) => {
      const value = filters[key];
      if (value !== undefined && value !== null && value !== '') {
        condition[key] = value;
      }
    });

    return condition as FindOptionsWhere<Product>;
  }

  protected applySearch(
    search?: string,
    searchFields: (keyof Product)[] = [],
  ): FindOptionsWhere<Product>[] | null {
    if (!search || searchFields.length === 0) return null;

    return searchFields.map(
      (field) =>
        ({
          [field]: ILike(`%${search}%`),
        }) as FindOptionsWhere<Product>,
    );
  }
}
