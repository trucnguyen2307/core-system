import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, switchMap, throwError, BehaviorSubject, filter, take } from 'rxjs';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AuthService } from '@/auth/auth.service';

let isRefreshing = false;
const refreshTokenSubject: BehaviorSubject<boolean | null> = new BehaviorSubject<boolean | null>(
  null,
);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const platformId = inject(PLATFORM_ID);
  const authService = inject(AuthService);

  if (!isPlatformBrowser(platformId) || req.url.includes('/admin/auth/refresh')) {
    return next(req);
  }

  const clonedReq = req.clone({ withCredentials: true });

  return next(clonedReq).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && err.error?.message === 'JWT_EXPIRED') {
        if (!isRefreshing) {
          isRefreshing = true;
          refreshTokenSubject.next(null);

          return authService.refreshToken('/admin/auth/refresh').pipe(
            switchMap(() => {
              isRefreshing = false;
              refreshTokenSubject.next(true);
              return next(req.clone({ withCredentials: true }));
            }),
            catchError((refreshErr) => {
              isRefreshing = false;
              refreshTokenSubject.next(false);
              return throwError(() => refreshErr);
            }),
          );
        } else {
          return refreshTokenSubject.pipe(
            filter((result) => result !== null),
            take(1),
            switchMap((result) => {
              if (result) {
                return next(req.clone({ withCredentials: true }));
              }
              return throwError(() => err);
            }),
          );
        }
      }
      return throwError(() => err);
    }),
  );
};
