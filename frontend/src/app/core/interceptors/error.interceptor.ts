import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { toast } from 'ngx-sonner';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const platformId = inject(PLATFORM_ID);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (!isPlatformBrowser(platformId)) {
        return throwError(() => error);
      }

      const status = error.status;
      const message = error.error?.message;

      if (status === 404 && req.url.includes('/client/cart/my-cart')) {
        return throwError(() => error);
      }

      switch (status) {
        case 401:
          toast.error('Unauthorized. Please login again.');
          break;
        case 403:
          toast.error('Forbidden. You do not have permission.');
          break;
        case 500:
          toast.error('Internal server error. Please try again later.');
          break;
        case 0:
          toast.error('Network error. Please check your connection.');
          break;
        default:
          toast.error(message || `An error occurred (${status})`);
          break;
      }

      return throwError(() => error);
    }),
  );
};
