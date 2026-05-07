import { Routes } from '@angular/router';
import { OrderRefundList } from './list/order_list_refund';
import { OrderRefundDetail } from './detail/order_refund_detail';

export const ORDER_REFUND_ROUTES: Routes = [
  {
    path: '',
    component: OrderRefundList,
    title: 'Order Refunds',
  },
  {
    path: 'edit/:id',
    component: OrderRefundDetail,
    title: 'Refund Detail',
  },
];
