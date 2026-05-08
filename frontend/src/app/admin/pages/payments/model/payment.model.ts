import { Order } from '@admin/pages/orders/model/order.model';
import { PaymentMethod } from '@admin/pages/payment-methods/model/payment-method.model';

export enum PaymentStatus {
  PENDING = 'PENDING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

export interface Payment {
  id: string;

  order_id: string;
  payment_method_id: number;

  status: PaymentStatus;
  amount: number | string;
  transaction_code: string;

  createdAt: string | Date;

  order?: Order;
  payment_method?: PaymentMethod;
}
