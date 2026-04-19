import { Staff } from '@admin/pages/staff/model/staff.model';

export enum OrderStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  COMPLETE = 'COMPLETE',
  CANCELLED = 'CANCELLED',
}

export enum DeliveryStatus {
  PENDING = 'PENDING',
  ASSIGNED = 'ASSIGNED',
  PICKED = 'PICKED',
  SHIPPING = 'SHIPPING',
  DELIVERED = 'DELIVERED',
  FAILED = 'FAILED',
}

export interface OrderDeliveries {
  id: number;
  order_id: string;
  staff_id?: string | null;
  staff_code?: string | null;
  shipping_address?: string;
  type: number | string;
  status: DeliveryStatus;
  createdAt: string | Date;
  updatedAt: string | Date;
  staff?: OrderStaff;
}

export interface OrderUser {
  id: string;
  fullName: string;
  phone?: string;
  avatar?: string;
}

export interface OrderStaff {
  id: string;
  name: string;
  staffCode: string;
}

export interface OrderItem {
  id: number;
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
  total_amount: number;
  createdAt: string | Date;
  updatedAt: string | Date;
  user?: OrderUser;
  staff?: OrderStaff;
  deliveries: OrderDeliveries[];
  order_items?: OrderItem[];
}
