import { OrderItem } from '@admin/pages/orders/model/order.model';

export enum OrderRefundStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  COMPLETED = 'COMPLETED',
}

export interface OrderRefund {
  id: number;
  order_id: string;
  order_item_id: number;
  user_id: string;
  quantity: number;
  reason: string;
  refund_amount: number;
  type: string;
  status: OrderRefundStatus;
  evidence_image: string | null;
  evidenceImage: string | null;
  staff_code: string | null;
  staff_note: string | null;
  processed_at: string | Date | null;
  orderItem?: OrderItem;
  createdAt: string | Date;
  updatedAt: string | Date;
}
