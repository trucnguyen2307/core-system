import { Routes } from '@angular/router';
import {  ProductDetail} from './detail/detail';
import { ProductList } from './list/list';
export const PRODUCT_ROUTES: Routes = [
  {
    path: '',
    component: ProductList,
    title: 'Danh sách sản phẩm'
  },
  {
    path: 'create',
    component: ProductDetail,
    title: 'Thêm mới sản phẩm'
  },
  {
    path: 'edit/:code', // Đổi :code thành :id để khớp với item.id bạn gửi từ list.ts
    component: ProductDetail,
    title: 'Cập nhật sản phẩm'
  }
];
