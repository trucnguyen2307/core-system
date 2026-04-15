export interface Category {
  id: number;
  category_code: string; // GA, GC, HB...
  name: string;
  image_url: string | null;
  description: string | null;
  isActive: boolean;

  // Timestamps đồng bộ với Product
  created_at: Date;
  updated_at: Date;
  deletedAt?: Date | null;
}
