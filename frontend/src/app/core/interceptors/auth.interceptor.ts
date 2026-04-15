import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, switchMap, throwError, BehaviorSubject, filter, take } from 'rxjs';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AuthService } from '@/auth/auth.service';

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
          : '/client/auth/refresh';

        return authService.refreshToken(refreshEndpoint).pipe(
          switchMap(() => {
            isRefreshing = false;
            refreshTokenSubject.next(true);
            return next(req.clone({ withCredentials: true }));
          }),
          catchError((refreshErr) => {
            isRefreshing = false;
            refreshTokenSubject.next(false);
            authService.clearUser();
            authService.redirectToLogin();
            return throwError(() => refreshErr);
          }),
        );
      }

      return refreshTokenSubject.pipe(
        filter((res) => res !== null),
        take(1),
        switchMap((res) =>
          res ? next(req.clone({ withCredentials: true })) : throwError(() => err),
        ),
      );
    }),
  );
};
