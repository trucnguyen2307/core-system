import { Routes } from '@angular/router';
import { adminModuleGuard } from '@/auth/auth.guard';

export const LIBRARY_ROUTES: Routes = [
  {
    path: '',
    canActivate: [adminModuleGuard],
    data: { module: 'library' },
    loadComponent: () => import('./library').then((m) => m.Library),
  },
];
