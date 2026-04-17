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
  order_item_id: number;
  reason: string;
  refund_amount: number;
  status: OrderRefundStatus;
  evidenceImage: string | null;
  orderItem?: OrderItem;
  createdAt: string | Date;
  updatedAt: string | Date;
}
