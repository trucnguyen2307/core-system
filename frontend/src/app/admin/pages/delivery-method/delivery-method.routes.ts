import { Routes } from '@angular/router';
import { DeliveryList } from '../deliverires/list/delivery_list';
import { DeliveryMethodList } from './list/delivery_method_list';
import { DeliveryMethodDetail } from './detail/deliver_method_detail';

export const DELIVERY_METHODS: Routes = [
  {
    path: '',
    component: DeliveryMethodList,
    title: 'Danh sách phương thức giao hàng',
  },
  {
    path: 'create',
    component: DeliveryMethodDetail,
    title: 'Thêm phương thức giao hàng',
  },
  {
    path: 'edit/:id',
    component: DeliveryMethodDetail,
    title: 'Cập nhật phương thức giao hàng',
  },
];
