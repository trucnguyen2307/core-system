import { Routes } from '@angular/router';
import { PaymentDetailComponent } from './detail/payment_history_detail';
import { PaymentComponent } from './list/payment_list';

export const PAYMENT_HISTORY_ROUTES: Routes = [
  {
    path: '',
    component: PaymentComponent,
    title: 'Payment History',
  },
  {
    path: ':id',
    component: PaymentDetailComponent,
    title: 'Payment Details',
  },
];
