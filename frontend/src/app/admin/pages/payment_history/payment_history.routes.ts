import { Routes } from '@angular/router';
import { PaymentHistoryComponent } from './payment_history';
<<<<<<< Updated upstream
import { PaymentDetailComponent } from './payment_history_detail/payment_history_detail';
=======
>>>>>>> Stashed changes

export const PAYMENT_HISTORY_ROUTES: Routes = [
  {
    path: '',
    component: PaymentHistoryComponent,
<<<<<<< Updated upstream
  },
  {
    path: 'edit/:id',
    component: PaymentDetailComponent,
=======
    title: 'Lịch sử thanh toán | Aura Admin',
  },
  {
    path: 'payment-history',
    component: PaymentHistoryComponent,
    title: 'Lịch sử thanh toán | Aura Admin',
>>>>>>> Stashed changes
  },
];
