export interface CreateBlogPayload {
  title: string;
  description?: string;
  image_url?: string;
  staff_id?: string;
  sort?: number;
}

export type UpdateBlogPayload = Partial<CreateBlogPayload>;
