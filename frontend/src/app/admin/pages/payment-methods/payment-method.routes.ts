import { Routes } from '@angular/router';
import { PaymentMethodListComponent } from './list/payment-method-list';
import { PaymentMethodDetailComponent } from './detail/payment-method-detail';

export const PAYMENT_METHOD_ROUTES: Routes = [
  {
    path: '',
    component: PaymentMethodListComponent,
    title: 'Lịch sử thanh toán | Aura Admin',
  },
  {
    path: ':id',
    component: PaymentMethodDetailComponent,
    title: 'Chi tiết thanh toán | Aura Admin',
  },
];
