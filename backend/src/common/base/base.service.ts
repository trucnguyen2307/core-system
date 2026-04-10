import { BadRequestException, NotFoundException } from '@nestjs/common';
import {
  DeepPartial,
  EntityManager,
  FindManyOptions,
  FindOneOptions,
  FindOptionsWhere,
  Repository,
} from 'typeorm';

export class BaseService<
  T extends { id?: IdType; deletedAt?: Date | null },
  IdType extends string | number = string | number,
> {
  constructor(protected readonly repo: Repository<T>) {}

  async create(data: DeepPartial<T>): Promise<T> {
    const entity = this.repo.create(data);
    return await this.repo.save(entity);
  }

  async createMany(
    data: DeepPartial<T>[],
    manager?: EntityManager,
  ): Promise<T[]> {
    if (!data || !Array.isArray(data) || data.length === 0) {
      return [];
    }
    const repo = manager
      ? manager.getRepository<T>(this.repo.target)
      : this.repo;
    const entities = repo.create(data);
    if (manager) {
      return await repo.save(entities);
    }
    // Use transaction if not provided
    return await this.repo.manager.transaction(async (trx) => {
      const txRepo = trx.getRepository<T>(this.repo.target);
      return await txRepo.save(entities);
    });
  }

  async update(
    id: IdType,
    data: DeepPartial<T>,
    manager?: EntityManager,
  ): Promise<T> {
    const repo = manager
      ? manager.getRepository<T>(this.repo.target)
      : this.repo;
    const entity = await repo.preload({
      id,
      ...data,
    });
    if (!entity) {
      throw new NotFoundException(`Entity with id ${id} not found`);
    }
    if (manager) {
      return await repo.save(entity);
    }
    // Use transaction if not provided
    return await this.repo.manager.transaction(async (trx) => {
      const txRepo = trx.getRepository<T>(this.repo.target);
      return await txRepo.save(entity);
    });
  }

  // async delete(id: IdType): Promise<void> {
  //   const whereCondition = { id } as FindOptionsWhere<T>;

  //   const entity = await this.repo.findOne({
  //     where: whereCondition,
  //     withDeleted: true,
  //   });
  //   if (!entity) {
  //     throw new NotFoundException(`Entity with id ${id} not found`);
  //   }
  //   if ('deletedAt' in entity) {
  //     await this.repo.update(id, {
  //       deletedAt: new Date(),
  //     } as unknown as import('typeorm').QueryDeepPartialEntity<T>);
  //   } else {
  //     // Hard delete
  //     await this.repo.delete(id);
  //   }
  // }
// Tìm đến hàm delete trong file BaseService.ts của bạn
async delete(id: IdType): Promise<any> { // Đổi void thành any
  const whereCondition = { id } as FindOptionsWhere<T>;

  const entity = await this.repo.findOne({
    where: whereCondition,
    withDeleted: true,
  });

  if (!entity) {
    throw new NotFoundException(`Entity with id ${id} not found`);
  }

  if ('deletedAt' in entity) {
    await this.repo.update(id, {
      deletedAt: new Date(),
    } as unknown as import('typeorm').QueryDeepPartialEntity<T>);
    return { id, softDeleted: true }; // Trả về object thay vì không trả gì
  } else {
    await this.repo.delete(id);
    return { id, hardDeleted: true }; // Trả về object
  }
}
  async findOne(options: FindOneOptions<T>): Promise<T | null> {
    return await this.repo.findOne(options);
  }

  async find(options?: FindManyOptions<T>): Promise<T[]> {
    return await this.repo.find(options);
  }

  /**
   * Paginate with basic validation for page/limit, and filter/search support.
   * @param options FindManyOptions, can include where, order, relations, etc.
   * @param page number
   * @param limit number
   * @returns data, meta
   */
  async paginate(
    options: FindManyOptions<T> = {},
    page = 1,
    limit = 10,
  ): Promise<{
    data: T[];
    meta: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }> {
    page = Number(page);
    limit = Number(limit);
    if (!Number.isInteger(page) || page < 1) {
      throw new BadRequestException('Page must be a positive integer');
    }
    if (!Number.isInteger(limit) || limit < 1 || limit > 1000) {
      throw new BadRequestException('Limit must be between 1 and 1000');
    }
    const [data, total] = await this.repo.findAndCount({
      ...options,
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

  /**
   * Basic filter/search using FindManyOptions
   * @param filter FindManyOptions<T>['where']
   * @param options FindManyOptions<T>
   */
  async search(
    filter: FindManyOptions<T>['where'],
    options: Omit<FindManyOptions<T>, 'where'> = {},
  ): Promise<T[]> {
    return await this.repo.find({
      ...options,
      where: filter,
    });
  }
}
