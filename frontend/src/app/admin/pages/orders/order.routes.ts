import { Routes } from '@angular/router';
import { OrderList } from './list/list';
import { OrderDetail } from './detail/detail';

export const ORDER_ROUTES: Routes = [
  {
    path: '',
    component: OrderList,
    title: 'Danh sách sản phẩm'
  },

   {
      path: 'create',
      component: OrderDetail,
      title: 'Thêm sản phẩm'
    }
    ,
    {
      path: 'detail/:id',
      component: OrderDetail,
      title: 'Cập nhật sản phẩm'
    }
];
