import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { catchError, map, of } from 'rxjs';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const isAdminRoute = state.url.startsWith('/admin');
  const endpoint = isAdminRoute ? '/admin/auth/me' : '/client/auth/me';

  return authService.getMe(endpoint).pipe(
    map(() => true),
    catchError(() => {
      authService.clearUser();
      router.navigate([isAdminRoute ? '/admin/login' : '/login']);
      return of(false);
    }),
  );
};
