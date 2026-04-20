import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from 'src/modules/admin/products/entities/product.entity';

@Injectable()
export class ClientProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async findOne(id: number): Promise<Product | null> {
    return await this.productRepository.findOne({
      where: {
        id: id,
        isActive: true,
      },
    });
  }

  async getClientProducts(query: any) {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      order = 'DESC',
      categoryId,
    } = query;

    const take = Number(limit);
    const skip = (Number(page) - 1) * take;
    const qb = this.productRepository.createQueryBuilder('product');

    qb.where('product.isActive = :active', { active: 1 });
    qb.andWhere('product.deletedAt IS NULL');

    if (categoryId) {
      qb.andWhere('product.category_id = :categoryId', { categoryId });
    }
    const validSortFields = ['createdAt', 'price', 'name', 'sort'];
    const finalSortBy = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const finalOrder = order?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    qb.orderBy(`product.${finalSortBy}`, finalOrder);
    qb.skip(skip).take(take);

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      meta: {
        total,
        page: Number(page),
        limit: take,
        totalPages: Math.ceil(total / take),
      },
    };
  }
}
