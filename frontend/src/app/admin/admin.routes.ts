import { Routes } from '@angular/router';
import { authGuard } from '../auth/auth.guard';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./layout/admin-layout.component').then((m) => m.AdminLayoutComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'employees',
        // ĐƯỜNG DẪN CHUẨN THEO ẢNH:
        loadComponent: () => 
          import('./pages/staff/staff-list').then((m) => m.StaffListComponent),
      },
    ],
  },
];