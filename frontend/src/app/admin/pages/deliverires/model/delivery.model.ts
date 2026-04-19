import { Staff } from '@admin/pages/staff/model/staff.model';

export enum DeliveryStatus {
  PENDING = 'PENDING',
  ASSIGNED = 'ASSIGNED',
  PICKED = 'PICKED',
  SHIPPING = 'SHIPPING',
  DELIVERED = 'DELIVERED',
  FAILED = 'FAILED',
}

export enum DeliveryType {
  STANDARD = 'STANDARD',
  EXPRESS = 'EXPRESS',
  ECONOMY = 'ECONOMY',
}

export interface Delivery {
  id: number;
  order_id: string;
  type: DeliveryType;
  staff_id: string | null;
  staff_code: string | null;
  status: DeliveryStatus;
  shipping_address: string;
  note: string | null;

  staff?: Staff | null;

  assignedAt: string | Date | null;
  pickedAt: string | Date | null;
  shippedAt: string | Date | null;
  deliveredAt: string | Date | null;
  failedAt: string | Date | null;

  createdAt: string | Date;
  updatedAt: string | Date;
}
