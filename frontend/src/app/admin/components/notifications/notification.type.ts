export interface Notification {
  id: number;
  type: string;
  module: string;
  title: string;
  message: string;
  is_read: boolean;
  createdAt: string;
  updatedAt: string;
  metadata?: {
    order_id?: string;
    delivery_id?: number;
    order_code: string;
    [key: string]: any;
  };
}
export interface NotificationResponse {
  data: Notification[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
