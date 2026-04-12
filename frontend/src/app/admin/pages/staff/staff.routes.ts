import { Routes } from '@angular/router';
import { StaffList } from './list/staff_list';
import { StaffDetail } from './detail/staff_detail';

export const STAFF_ROUTES: Routes = [
  {
    path: '',
    component: StaffList,
    title: 'Danh sách nhân viên | Aura Admin',
  },
  {
    path: 'create',
    component: StaffDetail,
    title: 'Thêm nhân viên mới | Aura Admin',
  },
  {
    path: 'edit/:id',
    component: StaffDetail,
    title: 'Cập nhật nhân viên | Aura Admin',
  },
];
