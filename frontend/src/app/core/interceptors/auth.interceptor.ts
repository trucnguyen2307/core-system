import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, switchMap, throwError, BehaviorSubject, filter, take, EMPTY } from 'rxjs';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AuthService } from '@/auth/auth.service';
import { toast } from 'ngx-sonner';

let isRefreshing = false;
const refreshTokenSubject = new BehaviorSubject<boolean | null>(null);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const platformId = inject(PLATFORM_ID);
  const authService = inject(AuthService);

  const isAuthEndpoint =
    req.url.includes('/auth/login') ||
    req.url.includes('/auth/refresh') ||
    req.url.includes('/auth/me');

  if (!isPlatformBrowser(platformId) || isAuthEndpoint) {
    return next(req);
  }

  return next(req.clone({ withCredentials: true })).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status !== 401) {
        return throwError(() => err);
      }

      if (!isRefreshing) {
        isRefreshing = true;
        refreshTokenSubject.next(null);

        const refreshEndpoint = req.url.includes('/admin')
          ? '/admin/auth/refresh'
          : '/auth/refresh-token';

        return authService.refreshToken(refreshEndpoint).pipe(
          switchMap(() => {
            isRefreshing = false;
            refreshTokenSubject.next(true);
            return next(req.clone({ withCredentials: true }));
          }),
          catchError(() => {
            isRefreshing = false;
            refreshTokenSubject.next(false);
            toast.error('Your session has expired. Please log in again.');
            authService.clearUser();
            authService.redirectToLogin();
            return EMPTY;
          }),
        );
      }

      return refreshTokenSubject.pipe(
        filter((res) => res !== null),
        take(1),
        switchMap((res) => (res ? next(req.clone({ withCredentials: true })) : EMPTY)),
      );
    }),
  );
};
