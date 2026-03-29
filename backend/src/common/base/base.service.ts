import { DEFAULT_ORDER } from 'src/constants/app.constant';
import {
  Repository,
  ObjectLiteral,
  FindOptionsOrder,
  FindOptionsWhere,
  DeepPartial,
} from 'typeorm';

export class BaseService<T extends ObjectLiteral> {
  constructor(private readonly repo: Repository<T>) {}

  async create(data: DeepPartial<T>): Promise<T> {
    const entity = this.repo.create(data);
    return await this.repo.save(entity);
  }

  async createMany(data: any[]): Promise<T[]> {
    const entities = this.repo.create(data);
    return await this.repo.save(entities);
  }

  async update(id: any, data: DeepPartial<T>): Promise<T | null> {
    await this.repo.update(id, data as any);
    return this.findOne(id);
  }

  async remove(id: any): Promise<boolean> {
    const result = await this.repo.delete(id);
    return result.affected > 0;
  }

  async findOne(id: any): Promise<T | null> {
    const options: FindOptionsWhere<T> = { id } as any;
    return await this.repo.findOne({ where: options });
  }

  async findByCondition(filter: FindOptionsWhere<T>): Promise<T | null> {
    return await this.repo.findOne({ where: filter });
  }

  async findAll(): Promise<T[]> {
    return await this.repo.find({
      order: DEFAULT_ORDER as FindOptionsOrder<T>,
    });
  }

  async paginate(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const [data, total] = await this.repo.findAndCount({
      skip,
      take: limit,
      order: DEFAULT_ORDER as FindOptionsOrder<T>,
    });

    return {
      data,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    };
  }
}
