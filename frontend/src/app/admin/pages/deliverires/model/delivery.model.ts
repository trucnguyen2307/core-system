import { Staff } from '@admin/pages/staff/model/staff.model';
import { Order } from '@admin/pages/orders/model/order.model';
import { DeliveryMethod } from '@admin/pages/delivery-method/model/delivery-method.model';

export enum DeliveryStatus {
  PENDING = 'PENDING',
  ASSIGNED = 'ASSIGNED',
  PICKED = 'PICKED',
  SHIPPING = 'SHIPPING',
  DELIVERED = 'DELIVERED',
  FAILED = 'FAILED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
}

export enum DeliveryType {
  STANDARD = 'STANDARD',
  EXPRESS = 'EXPRESS',
  ECONOMY = 'ECONOMY',
}

export interface Delivery {
  id: string | number;

  order_id: string;
  order?: Order | null;

  delivery_method_id: number;
  delivery_method?: DeliveryMethod | null;

  staff_id: string | null;
  staff_code: string | null;
  staff?: Staff | null;

  status: DeliveryStatus;

  shipping_address: string;

  assignedAt: string | Date | null;
  pickedAt: string | Date | null;
  shippedAt: string | Date | null;
  deliveredAt: string | Date | null;
  failedAt: string | Date | null;
  cancelledAt: string | Date | null;

  fail_reason: string | null;
  retry_count: number;

  note: string | null;

  createdAt: string | Date;
  updatedAt: string | Date;
}
