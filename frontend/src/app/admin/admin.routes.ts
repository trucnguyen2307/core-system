import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./layout/admin-layout.component').then((m) => m.AdminLayoutComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

      {
        path: 'dashboard',
        loadComponent: () =>
          import('@admin/pages/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },

      // {
      //   path: 'staff',
      //   loadComponent: () => import('./pages/staff/staff.component').then((m) => m.StaffComponent),
      // },
      // {
      //   path: 'roles',
      //   loadComponent: () => import('./pages/roles/roles.component').then((m) => m.RolesComponent),
      // },
      // {
      //   path: 'users',
      //   loadComponent: () => import('./pages/users/users.component').then((m) => m.UsersComponent),
      // },
    ],
  },
];
