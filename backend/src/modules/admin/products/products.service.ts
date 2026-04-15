import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Not, Repository } from 'typeorm';
import { BaseService } from 'src/common/base/base.service';
import { Category } from '../categories/entities/category.entity';
import { CreateProductDto } from './dto/CreateProductDto';
import { UpdateProductDto } from './dto/update-product.dto';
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

  /**
   * Lấy danh sách sản phẩm kèm phân trang, tìm kiếm và lọc theo danh mục
   */
  async findAllWithRelation(query: any) {
    const { page = 1, limit = 10, search, categoryId } = query;

    // Khởi tạo điều kiện lọc (Where clause)
    const where: any = {};

    // 1. Lọc theo danh mục nếu có
    if (categoryId) {
      where.category_id = categoryId;
    }

    // 2. Xử lý tìm kiếm (Nếu có search thì tìm theo Tên hoặc Mã SP)
    let whereCondition = where;
    if (search) {
      whereCondition = [
        { ...where, name: Like(`%${search}%`) },
        { ...where, product_code: Like(`%${search}%`) },
      ];
    }

    // Tận dụng hàm paginate của BaseService
    return this.paginate(
      {
        where: whereCondition,
        relations: ['category'],
        order: { createdAt: 'DESC' } as any,
      },
      page,
      limit,
    );
  }

  /**
   * Tìm 1 sản phẩm theo mã (Dùng cho xem chi tiết)
   */
  async findByCode(code: string): Promise<Product> {
    const product = await this.productRepo.findOne({
      where: { product_code: code },
      relations: ['category'],
    });
    if (!product) throw new BadRequestException(`Không tìm thấy mã SP: ${code}`);
    return product;
  }

  /**
   * Tạo sản phẩm với mã tự động sinh
   */
  async createProduct(data: CreateProductDto): Promise<Product> {
    const category = await this.categoryRepo.findOneBy({ id: data.categoryId });
    if (!category) {
      throw new BadRequestException(`Danh mục không tồn tại ID: ${data.categoryId}`);
    }

    // Sinh mã sản phẩm
    const generatedCode = await this.generateProductCode(category);

    const product = this.productRepo.create({
      ...data,
      product_code: generatedCode,
      category_id: data.categoryId,
    });

    return this.productRepo.save(product);
  }

  /**
   * Hàm hỗ trợ sinh mã sản phẩm (Ví dụ: MP00001)
   */
  private async generateProductCode(category: Category): Promise<string> {
    const count = await this.productRepo.count({
      where: { category_id: category.id },
    });
    const nextNumber = (count + 1).toString().padStart(5, '0');
    return `${category.category_code}${nextNumber}`;
  }

  /**
   * Ghi đè hàm update để check mã trùng và xử lý categoryId
   */
  override async update(id: number, data: UpdateProductDto): Promise<Product> {
    // 1. Check trùng mã SP (Nếu data có gửi mã mới lên)
    if (data.product_code) {
      const existing = await this.productRepo.findOne({
        where: { product_code: data.product_code, id: Not(id) },
      });
      if (existing) throw new BadRequestException('Mã sản phẩm này đã được sử dụng');
    }

    // 2. Chuẩn hóa dữ liệu (Chuyển categoryId từ DTO sang category_id trong DB)
    const updateData: any = { ...data };
    if (data.categoryId) {
      updateData.category_id = data.categoryId;
      delete updateData.categoryId;
    }

    return super.update(id, updateData);
  }

  /**
   * Các hàm xóa/sửa theo mã (Gửi qua Service xử lý trung gian)
   */
  async updateByCode(code: string, data: UpdateProductDto): Promise<Product> {
    const product = await this.findByCode(code);
    return this.update(product.id, data);
  }

  async removeByCode(code: string): Promise<any> {
    const product = await this.findByCode(code);
    return this.productRepo.remove(product);
  }
}