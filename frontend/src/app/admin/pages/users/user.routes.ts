import { Routes } from '@angular/router';
import { UserList } from './list/user_list';
import { UserDetail } from './detail/user_detail';

export const USER_ROUTES: Routes = [
  {
    path: '',
    component: UserList,
    title: 'Danh sách người dùng',
  },
  {
    path: 'create',
    component: UserDetail,
    title: 'Thêm người dùng mới',
  },
  {
    path: 'edit/:id',
    component: UserDetail,
    title: 'Cập nhật người dùng',
  },
];
