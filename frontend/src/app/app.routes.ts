import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';
import { guestGuard } from './auth/guest.guard';
export const routes: Routes = [
  {
    path: 'admin/login',
    canActivate: [guestGuard],
    loadComponent: () => import('@admin/pages/login/login').then((m) => m.AdminLogin),
  },

  {
    path: 'staff/login',
    canActivate: [guestGuard],
    loadComponent: () => import('@/staff/login/login').then((m) => m.AdminLogin),
  },

  {
    path: 'admin',
    loadChildren: () => import('@admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },

  // {
  //   path: 'login',
  //   loadComponent: () => import('./admin/login/login').then((m) => m.Login),
  // },

  {
    path: '',
    loadChildren: () => import('@client/client.routes').then((m) => m.CLIENT_ROUTES),
  },

  {
    path: '**',
    redirectTo: '',
  },
];
