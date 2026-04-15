export interface CreateCategoryPayload {
  category_code: string;
  name: string;
  image_url?: string;
  description?: string;
  isActive?: boolean;
}

export interface UpdateCategoryPayload {
  category_code?: string;
  name?: string;
  image_url?: string;
  description?: string;
  isActive?: boolean;
}
