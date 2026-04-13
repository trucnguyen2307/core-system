import { Staff } from "@admin/pages/staff/model/staff.model";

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
  STANDARD = 'STANDARD',
  EXPRESS = 'EXPRESS',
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
}