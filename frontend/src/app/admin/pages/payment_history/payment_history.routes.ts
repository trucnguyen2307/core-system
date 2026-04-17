import { Routes } from '@angular/router';
import { PaymentHistoryComponent } from './payment_history';
import { PaymentDetailComponent } from './payment_history_detail/payment_history_detail';

export const PAYMENT_HISTORY_ROUTES: Routes = [
  {
    path: '',
    component: PaymentHistoryComponent,
  },
  {
    path: 'edit/:id',
    component: PaymentDetailComponent,
  },
];
