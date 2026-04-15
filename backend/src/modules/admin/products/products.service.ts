import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DeepPartial } from 'typeorm';
import { BaseService } from 'src/common/base/base.service';
import { Category } from '../categories/entities/category.entity';
import { CreateProductDto } from './dto/CreateProductDto';
import { UpdateProductDto } from './dto/UpdateProductDto';
import { Product } from './entities/product.entity';

@Injectable()
export class ProductsService extends BaseService<Product, number> {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,

    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
  ) {
    super(productRepo);
  }

  override async create(data: CreateProductDto): Promise<Product> {
    const category = await this.categoryRepo.findOneBy({ id: data.categoryId });
    if (!category) {
      throw new BadRequestException(`Category not found`);
    }

    const productCode = await this.generateProductCode(category);

    const entityData = {
      ...data,
      product_code: productCode,
      category_id: data.categoryId,
    };

    return super.create(entityData as DeepPartial<Product>);
  }

  override async update(id: number, data: UpdateProductDto): Promise<Product> {
    const updateData: any = { ...data };

    if (data.categoryId) {
      updateData.category_id = data.categoryId;
    }

    return super.update(id, updateData);
  }

  private async generateProductCode(category: Category): Promise<string> {
    const count = await this.productRepo.count({
      where: { category_id: category.id },
    });
    const nextNumber = (count + 1).toString().padStart(5, '0');
    return `${category.category_code}${nextNumber}`;
  }
}
