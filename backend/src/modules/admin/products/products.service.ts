import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { Category } from '../categories/entities/category.entity';
import { CreateProductDto } from './dto/CreateProductDto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
  ) {}

  // Lấy danh sách có phân trang
  async findAll(page: number = 1, limit: number = 10) {
    const [data, total] = await this.productRepo.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      relations: ['category'],
      order: { created_at: 'DESC' } as any,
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

  // Tạo sản phẩm mới với mã tự sinh
 // products.service.ts (Backend)
async create(dto: CreateProductDto) {
  // 1. Lấy ID an toàn
  const id = dto.categoryId || (dto as any).category_id;

  const category = await this.categoryRepo.findOneBy({ id: id });
  
  if (!category) {
    throw new BadRequestException(`Không tìm thấy danh mục với ID: ${id}`);
  }

  // 2. Đếm số sản phẩm thuộc danh mục này
  const count = await this.productRepo.count({ 
    where: { category: { id: id } } 
  });

  // 3. Sinh mã (Mã này sẽ lấy từ category_code trong DB, ví dụ 'QQ' hoặc 'NH')
  const nextNumber = (count + 1).toString().padStart(5, '0');
  const generatedCode = `${category.category_code}${nextNumber}`; 

  // 4. Tạo Object sản phẩm (Cách viết này an toàn nhất cho TypeORM)
  const product = this.productRepo.create({
    name: dto.name,
    description: dto.description,
    price: dto.price,
    stock: dto.stock,
    isActive: true,
    product_code: generatedCode,
    // Chỉ gán ID danh mục để tránh lỗi vòng lặp dữ liệu khi lưu
    category: { id: category.id } 
  });
  
  // 5. Lưu và trả về
  const savedProduct = await this.productRepo.save(product);
  
  // Trả về kèm theo mã đã sinh để Frontend điều hướng trang
  return {
    ...savedProduct,
    product_code: generatedCode
  };
}
  // Tìm sản phẩm theo MÃ (Ví dụ: GA00001)
  async findByCode(code: string) {
    const product = await this.productRepo.findOne({ 
      where: { product_code: code }, 
      relations: ['category'] 
    });
    if (!product) throw new NotFoundException(`Không tìm thấy sản phẩm mã ${code}`);
    return product;
  }

  // Cập nhật sản phẩm theo MÃ
  async update(code: string, dto: UpdateProductDto) {
    const product = await this.findByCode(code);
    Object.assign(product, dto);
    return await this.productRepo.save(product);
  }

  // Xóa sản phẩm theo MÃ
  async remove(code: string) {
    const product = await this.findByCode(code);
    await this.productRepo.remove(product);
    return { message: `Đã xóa sản phẩm mã ${code} thành công` };
  }
}