import { Routes } from '@angular/router';
import { Detail } from './detail/detail';
import { List } from './list/list';

export const PRODUCT_ROUTES: Routes = [
  {
    path: '',
    component: List,
    title: 'Danh sách sản phẩm'
  },
  {
    path: 'create',
    component: Detail,
    title: 'Thêm mới sản phẩm'
  },
  {
    path: 'edit/:code',
    component: Detail,
    title: 'Cập nhật sản phẩm'
  }
];
