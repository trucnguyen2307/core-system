export interface CreateOrderRefundDto {
  order_item_id: number;
  reason: string;
  refund_amount: number;
  evidenceImage?: File | string;
}
