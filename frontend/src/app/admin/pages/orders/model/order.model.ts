export enum OrderStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
  ASSIGNED = 'ASSIGNED',
  COMPLETED = 'COMPLETED',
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
  sort?: number;
  order_id: string;
  staff_id?: string | null;
  staff_code?: string | null;
  shipping_address?: string;
  status: DeliveryStatus;

  delivery_method_id: number;
  delivery_price: number | string;

  assignedAt?: string | Date | null;
  pickedAt?: string | Date | null;
  shippedAt?: string | Date | null;
  deliveredAt?: string | Date | null;
  failedAt?: string | Date | null;

  fail_reason?: string | null;
  retry_count?: number;
  note?: string | null;

  createdAt: string | Date;
  updatedAt: string | Date;
  staff?: OrderStaff;
}

export interface OrderUser {
  id: string;
  fullName: string;
  phone?: string;
  avatar?: string;
  email?: string;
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
  product: {
    id?: number;
    name: string;
    image_url: string;
    product_code: string;
    description?: string;
  };
}

export interface Order {
  id: string;
  sort: number;
  order_code: string;
  staff_id: string | null;
  staff_code: string | null;
  user_id: string;
  shipping_address: string | null;
  status: OrderStatus;
  total_amount: number;
  delivery_price?: string | number;
  delivery_method_id?: number | string;
  payment_method_id?: number | string;

  createdAt: string | Date;
  updatedAt: string | Date;

  user?: OrderUser;
  staff?: OrderStaff;
  deliveries: OrderDeliveries[];
  order_items: OrderItem[];
}
