import { Routes } from '@angular/router';
import { ProductDetail } from './detail/product_detail';
import { ProductList } from './list/product_list';
export const PRODUCT_ROUTES: Routes = [
  {
    path: '',
    component: ProductList,
    title: 'Danh sách sản phẩm',
  },
  {
    path: 'create',
    component: ProductDetail,
    title: 'Thêm mới sản phẩm',
  },
  {
    path: 'edit/:id',
    component: ProductDetail,
    title: 'Cập nhật sản phẩm',
  },
];
