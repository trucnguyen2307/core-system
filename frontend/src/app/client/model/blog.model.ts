export interface BlogAuthor {
  id: string;
  name?: string;
  fullName?: string;
  email?: string;
  staffCode?: string;
}

export interface Blog {
  id: number;
  title: string;
  description?: string;
  image_url?: string;
  staff_id: string;
  staff?: BlogAuthor;
  sort?: number;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}
