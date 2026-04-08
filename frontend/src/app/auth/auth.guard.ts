import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const isAdminRoute = state.url.startsWith('/admin');

  const endpoint = isAdminRoute ? '/admin/auth/me' : '/client/auth/me';

  return authService.getMe(endpoint).pipe(
    map(() => true),
    catchError(() => {
      if (isAdminRoute) {
        router.navigate(['/admin/login']);
      } else {
        router.navigate(['/login']);
      }
      return of(false);
    }),
  );
};
