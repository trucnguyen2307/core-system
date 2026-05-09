export interface FeedbackUser {
  id: string;
  fullName?: string;
  email?: string;
}

export interface FeedbackStaff {
  id: string;
  name?: string;
  staffCode?: string;
  email?: string;
}

export interface FeedbackProduct {
  id: number;
  name?: string;
  product_code?: string;
}

export interface Feedback {
  id: number;
  sort: number;
  rating: number | null;
  comment?: string;
  images?: string[];
  status: boolean;
  order_item_id: number;
  product_id: number;
  user_id: string;
  staff_id?: string | null;
  user?: FeedbackUser;
  staff?: FeedbackStaff;
  product?: FeedbackProduct;
  createdAt: Date | string;
  updatedAt: Date | string;
}
