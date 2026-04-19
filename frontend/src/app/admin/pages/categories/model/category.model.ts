export interface Category {
  id: number;
  category_code: string;
  name: string;
  image_url: string | null;
  description: string | null;
  isActive: boolean;

  created_at: Date;
  updated_at: Date;
  deletedAt?: Date | null;
  productCount?: number;
}
