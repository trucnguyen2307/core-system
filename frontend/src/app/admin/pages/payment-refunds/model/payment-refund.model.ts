export enum RefundStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export interface PaymentRefundPayment {
  id: string;
  order_id: string;
  amount: number;
  status: string;
  transaction_code: string;
  payment_method?: { name: string; code: string };
  order?: {
    id: string;
    order_code: string;
    total_amount: number;
    user?: { fullName: string; phone?: string };
  };
}

export interface PaymentRefundOrderRefund {
  id: string;
  reason: string;
  refund_amount: number;
  quantity: number;
  type: string;
  status: string;

  order?: {
    id: string;
    order_code: string;
    user?: { fullName: string; phone?: string };
  };

  orderItem?: {
    id: number;
    quantity: number;
    price: number;
    product: {
      name: string;
      image_url: string;
      product_code: string;
    };
    order?: {
      id: string;
      order_code: string;
    };
  };
}

export interface PaymentRefundStaff {
  id: string;
  name: string;
  staffCode: string;
}

export interface PaymentRefund {
  id: string;
  payment_id: string;
  order_refund_id: number | null;
  staff_id: string | null;
  amount: number;
  status: RefundStatus;
  transaction_code: string | null;
  processed_at: string | Date | null;
  failure_reason: string | null;
  payment?: PaymentRefundPayment;
  orderRefund?: PaymentRefundOrderRefund;
  staff?: PaymentRefundStaff;
  createdAt: string | Date;
  updatedAt: string | Date;
  order?: {
    id: string;
    order_code: string;
    user?: { fullName: string; phone?: string };
  };
}
