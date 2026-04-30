
/**
 * Interface cho bảng Categories (Liên kết ManyToOne)
 * Phản chiếu cấu trúc từ Category Entity
 */
export interface Category {
  id: number;
  name: string;
  category_code: string;
  description?: string;
}

export interface ProductImage {
  id: number;
  product_id: number;
  image_url: string;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * Interface Product chính
 * Dùng để hiển thị dữ liệu từ API (có đầy đủ timestamp và relation)
 */
export interface Product {
  id: number;

  product_code: string; // Mã SP tự sinh (Ví dụ: SP00001)

  name: string;

  image_url: string | null;

  description: string | null;

  price: number;

  stock: number;


  // Foreign Key (Dùng khi xử lý logic ID)
  category_id?: number;

  // Relation (Dùng khi hiển thị: item.category?.name)
  category?: Category;

  product_images?: ProductImage[];

  created_at: Date;
  updated_at: Date;
  deletedAt?: Date | null;
}
