import { Routes } from '@angular/router';

export const ROLE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/roles').then((m) => m.RoleList),
    title: 'Danh sách vai trò',
  },
  {
    path: 'create',
    loadComponent: () => import('./detail/role_detail').then((m) => m.RoleDetail),
    title: 'Thêm mới vai trò',
  },
  {
    path: 'edit/:id',
    loadComponent: () => import('./detail/role_detail').then((m) => m.RoleDetail),
    title: 'Cập nhật vai trò',
  },
];
