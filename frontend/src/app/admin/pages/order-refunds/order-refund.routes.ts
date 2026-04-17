import { Routes } from '@angular/router';
import { OrderRefundList } from './list/order_list_refund';

export const ORDER_REFUND_ROUTES: Routes = [
  {
    path: '',
    component: OrderRefundList,
    title: 'Danh sách đơn hàng',
  },
//   {
//     path: 'edit/:id',
//     component: ,
//     title: 'Cập nhật đơn hàng',
//   },
];
