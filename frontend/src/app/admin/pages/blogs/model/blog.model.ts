export interface BlogAuthor {
  id: string;
  name?: string;
  fullName?: string;
  email?: string;
  staffCode?: string;
}

export interface Blog {
  id: number;
  sort?: number;
  title: string;
  description?: string;
  image_url?: string;
  staff_id: string;
  staff?: BlogAuthor;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}
