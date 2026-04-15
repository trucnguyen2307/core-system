import { Staff } from '@admin/pages/staff/model/staff.model';

/**
 * Enum quản lý trạng thái đơn hàng
 * Khớp 1:1 với OrderStatus enum bên NestJS
 */
export enum OrderStatus {
  PENDING = 'PENDING',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
}

/**
 * Enum quản lý hình thức giao hàng
 */
export enum DeliveryType {
  STANDARD = 1,
  EXPRESS = 2,
}

export interface OrderItem {
  id?: string;
  order_id?: string;
  product_id: string; // Mã sản phẩm (Ví dụ: GA00001)
  quantity: number; // Số lượng mua
  price?: number; // Giá lúc mua (nếu Backend có trả về)
  product?: any; // Chứa thông tin chi tiết SP (tên, hình) nếu BE dùng relations
}

/**
 * Interface chính cho bảng Orders
 */
export interface Order {
  id: string;
  order_code: string;
  user_id: string;
  status: OrderStatus;
  delivery_type: DeliveryType;
  total_amount: number;
  shipping_address: string;
  staff_id: string | null;
  staff?: Staff;
  createdAt: Date;
  updatedAt: Date;
  items?: OrderItem[];
}
