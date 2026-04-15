import { 
  IsNotEmpty, 
  IsNumber, 
  IsOptional, 
  IsString, 
  MaxLength, 
  Min 
} from 'class-validator';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty({ message: 'Tên sản phẩm không được để trống' })
  @MaxLength(255)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  image_url?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNumber()
  @Min(0, { message: 'Giá sản phẩm phải lớn hơn hoặc bằng 0' })
  price: number;

  @IsNumber()
  @IsOptional()
  @Min(0, { message: 'Số lượng tồn kho không được âm' })
  stock?: number;

  @IsNumber()
  @IsNotEmpty({ message: 'Vui lòng chọn danh mục' })
  categoryId: number; // Frontend thường gửi camelCase, Service sẽ map lại sau

  @IsOptional()
  isActive?: boolean;
  
  // Lưu ý: product_code không có ở đây vì Service sẽ tự sinh mã
}