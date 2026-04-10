export interface Product {
  id: number;
  product_code: string; // Mã GA...
  name: string;
  price: number;
  stock: number;
  description?: string;
  category_id?: number; // Dùng khi tạo mới
  category?: {
    id: number;
    name: string;
    category_code: string;
  };
  created_at?: string;
  updated_at?: string;
}
