import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const guestGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const currentUrl = state.url;
  const isAdminRoute = currentUrl.startsWith('/admin');

  if (!isAdminRoute) {
    return true;
  }

  return authService
    .getMe('/admin/auth/me')
    .toPromise()
    .then(() => {
      router.navigate(['/admin/dashboard']);
      return false;
    })
    .catch(() => {
      return true;
    });
};
