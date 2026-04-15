import { Routes } from '@angular/router';
import { OrderDetail } from './detail/detail';
import { OrderListComponent } from './list/list';

export const ORDER_ROUTES: Routes = [
  {
    path: '',
    component: OrderListComponent,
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
