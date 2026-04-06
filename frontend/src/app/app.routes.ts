  import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';
  export const routes: Routes = [

    
    {
      path: 'login',
      loadComponent: () =>
        import('./auth/login/login').then(m => m.Login),
    },

    {
      path: 'admin',
      canActivate: [authGuard],
      loadChildren: () =>
        import('@admin/admin.routes').then((m) => m.ADMIN_ROUTES),
    },

    {
      path: '',
      loadChildren: () =>
        import('@client/client.routes').then((m) => m.CLIENT_ROUTES),
    },

    {
      path: '**',
      redirectTo: '',
    },
  ];