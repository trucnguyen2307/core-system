export enum PaymentStatus {
  PENDING = 'PENDING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

export enum PaymentMethod {
  CASH = 'CASH',
  MOMO = 'MOMO',
  SEPAY = 'SEPAY',
}

export interface PaymentHistory {
  id: number;
  order_id: number;
  payment_method: PaymentMethod;
  status?: PaymentStatus;
  amount: number;
  transaction_code?: string;
  createdAt: Date;
}
