import { Routes } from '@angular/router';
import { DeliveryList } from './list/delivery_list';
import { DeliveryDetail } from './detail/delivery_detail';

export const DELIVERY_ROUTES: Routes = [
  {
    path: '',
    component: DeliveryList,
    title: 'Danh sách giao hàng',
  },
  {
    path: 'edit/:id',
    component: DeliveryDetail,
    title: 'Cập nhật giao hàng',
  },
];
