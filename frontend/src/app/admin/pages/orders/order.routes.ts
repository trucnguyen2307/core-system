import { Routes } from '@angular/router';
import { OrderDetail } from './detail/order_detail';
import { OrderList } from './list/order_list';

export const ORDER_ROUTES: Routes = [
  {
    path: '',
    component: OrderList,
    title: 'Danh sách đơn hàng',
  },

  {
    path: 'create',
    component: OrderDetail,
    title: 'Thêm đơn hàng',
  },
  {
    path: 'edit/:id',
    component: OrderDetail,
    title: 'Cập nhật đơn hàng',
  },
];
