import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { catchError, map, of } from 'rxjs';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const isAdminRoute = state.url.startsWith('/admin');
  const endpoint = isAdminRoute ? '/admin/auth/me' : '/auth/profile';

  return authService.getMe(endpoint).pipe(
    map(() => true),
    catchError(() => {
      authService.clearUser();
      router.navigate([isAdminRoute ? '/admin/login' : '/login']);
      return of(false);
    }),
  );
};

export const adminModuleGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const moduleName = route.data?.['module'] as string | undefined;

  if (!moduleName) return true;

  const modules = authService.userModules();
  if (modules.includes(moduleName)) return true;

  router.navigate(['/admin/dashboard']);
  return false;
};
