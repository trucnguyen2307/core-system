import { Routes } from '@angular/router';
import { PaymentHistoryComponent } from './payment_history';

export const PAYMENT_HISTORY_ROUTES: Routes = [
  {
    path: '',
    component: PaymentHistoryComponent,
    title: 'Lịch sử thanh toán | Aura Admin',
  },
  {
    path: 'payment-history',
    component: PaymentHistoryComponent,
    title: 'Lịch sử thanh toán | Aura Admin',
  },
];
