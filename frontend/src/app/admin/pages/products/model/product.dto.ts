
export interface CreateProductPayload {
  name: string;
  image_url?: string;
  description?: string;
  price: number;
  stock?: number;
  categoryId: number; // Dùng camelCase để khớp với DTO bên NestJS
  isActive?: boolean;
}

export interface UpdateProductPayload {
  name?: string;
  product_code?: string; // Cho phép sửa mã nếu cần
  image_url?: string;
  description?: string;
  price?: number;
  stock?: number;
  categoryId?: number;
  isActive?: boolean;
}
