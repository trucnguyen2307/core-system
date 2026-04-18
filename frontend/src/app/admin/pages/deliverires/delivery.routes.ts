import { Routes } from '@angular/router';
import { DeliveryList } from './list/delivery_list';

export const DELIVERY_ROUTES: Routes = [
  {
    path: '',
    component: DeliveryList,
    title: 'Danh sách đơn hàng',
  },
//   {
//     path: 'edit/:id',
//     component: OrderDetail,
//     title: 'Cập nhật đơn hàng',
//   },
];
