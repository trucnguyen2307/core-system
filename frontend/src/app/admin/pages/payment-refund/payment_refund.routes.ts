import { Routes } from '@angular/router';
import { PaymentRefundList } from './list/payment_refund_list';
import { PaymentRefundDetail } from './detail/payment_refund_detail';

export const PAYMENT_REFUND_ROUTES: Routes = [
  {
    path: '',
    component: PaymentRefundList,
    title: 'Payment Refunds',
  },
  {
    path: 'edit/:id',
    component: PaymentRefundDetail,
    title: 'Payment Refund Detail',
  },
];
