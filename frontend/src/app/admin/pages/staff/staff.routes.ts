import { Routes } from '@angular/router';
import { StaffList } from './list/staff_list';

export const STAFF_ROUTES: Routes = [
  {
    path: '',
    component: StaffList,
    title: 'Danh sách nhân viên | Aura Admin',
  },
  /* { 
    path: 'create', 
    component: StaffDetailComponent, 
    title: 'Thêm nhân viên mới' 
  },
  { 
    path: 'edit/:id', 
    component: StaffDetailComponent, 
    title: 'Chỉnh sửa nhân viên' 
  } 
  */
];
