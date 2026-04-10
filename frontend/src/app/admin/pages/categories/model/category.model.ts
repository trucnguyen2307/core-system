export interface Category {
  id: number;
  category_code: string; // Ví dụ: CAT001
  name: string;
  description?: string;
  isActive: boolean;
  created_at?: Date;
  updated_at?: Date;
}