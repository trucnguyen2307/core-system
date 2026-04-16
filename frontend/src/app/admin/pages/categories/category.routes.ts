import { Routes } from '@angular/router';
import { CategoryList } from './list/category_list';
import { Detail } from './detail/category_detail';
export const CATEGORY_ROUTES: Routes = [
  {
    path: '',
    component: CategoryList,
    title: 'Danh sách danh mục | Aura'
  },
  {
    path: 'create',
    component: Detail,
    title: 'Thêm mới danh mục | Aura'
  },
  {
    path: 'edit/:code', // Sử dụng category_code để xác định danh mục cần sửa
    component: Detail,
    title: 'Cập nhật danh mục | Aura'
  }
];
