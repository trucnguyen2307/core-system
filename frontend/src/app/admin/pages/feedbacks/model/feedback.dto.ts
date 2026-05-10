export interface CreateFeedbackPayload {
  rating: number;
  comment?: string;
  images?: string[];
  order_item_id: number;
  product_id: number;
  user_id: string;
  staff_id?: string | null;
  status?: boolean;
}

export type UpdateFeedbackPayload = Partial<CreateFeedbackPayload>;

export interface ReplyFeedbackPayload {
  comment: string;
  images?: string[];
}
