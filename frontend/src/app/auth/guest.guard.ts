import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { of } from 'rxjs';

export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const admin = authService.currentUser();

  if (admin) {
    router.navigate(['/admin/dashboard']);
    return of(false);
  }

  return of(true);
};
