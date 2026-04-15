import { Routes } from '@angular/router';
import { UserListComponent } from './list/list';
import { UserDetailComponent } from './detail/detail';
export const USER_ROUTES: Routes = [
  {
    path: '',
    component: UserListComponent,
    title: 'Danh sách người dùng',
  },

  {
    path: 'create',
    component: UserDetailComponent,
    title: 'Thêm người dùng',
  },
  {
    path: 'detail/:id',
    component: UserDetailComponent,
    title: 'Cập nhật người dùng',
  },
];
