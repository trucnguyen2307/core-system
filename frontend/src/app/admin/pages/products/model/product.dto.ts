export interface CreateProductPayload {
  name: string;
  image_url?: string;
  description?: string;
  price: number;
  stock?: number;
  categoryId: number;
  isActive?: boolean;
}

export interface UpdateProductPayload {
  name?: string;
  product_code?: string;
  image_url?: string;
  description?: string;
  price?: number;
  stock?: number;
  categoryId?: number;
  isActive?: boolean;
}
