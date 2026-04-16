import { Staff } from '@admin/pages/staff/model/staff.model';

export enum OrderStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING', // Bổ sung thêm cho logic thực tế
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  COMPLETE = 'COMPLETE',
  CANCELLED = 'CANCELLED',
}

export enum DeliveryType {
  STANDARD = '1', // Sửa lại thành string vì JSON của bạn trả về "1"
  EXPRESS = '2',
}

/**
 * Interface thu gọn cho User (Buyer)
 */
export interface OrderUser {
  id: string;
  fullName: string;
  phone?: string;
  avatar?: string;
}

/**
 * Interface thu gọn cho Staff (Người xử lý)
 */
export interface OrderStaff {
  id: string;
  name: string;
  staffCode: string;
}

export interface OrderItem {
  id: number; // Theo database của bạn là number tự tăng
  order_id: string;
  product_id: number;
  quantity: number;
  price: number;
  status: string;
  product?: {
    name: string;
    image_url: string;
    product_code: string;
  };
}

export interface Order {
  id: string;
  sort: number;
  order_code: string;
  staff_id: string | null;
  staff_code: string | null;
  user_id: string;
  shipping_address: string;
  status: OrderStatus;
  delivery_type: DeliveryType;
  total_amount: number;
  createdAt: string | Date;
  updatedAt: string | Date;

  user?: OrderUser;
  staff?: OrderStaff;
  order_items?: OrderItem[];
}
