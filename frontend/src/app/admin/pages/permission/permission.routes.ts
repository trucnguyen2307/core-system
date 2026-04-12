import { Routes } from '@angular/router';
import { PermissionList } from './list/permission';

export const PERMISSION_ROUTES: Routes = [
  {
    path: '',
    component: PermissionList,
    title: 'Danh sách quyền | Aura Admin',
  },
];

