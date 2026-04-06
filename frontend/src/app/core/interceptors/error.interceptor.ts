import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { inject } from '@angular/core';
import { ToastrService } from 'ngx-toastr';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toastr = inject(ToastrService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const message = error.error?.message || 'A system error has occurred';
      const status = error.status;

      // --- LOGIC TO HIDE THE RED BOX ON LOGIN ---
      // We check if the URL contains 'auth/login'.
      // If it's the login page, we DON'T call toastr.error.
      const isLoginRequest = req.url.includes('auth/login');

      if (!isLoginRequest) {
        toastr.error(message, `Error ${status}`, {
          enableHtml: true,
          closeButton: true,
          timeOut: 3000,
        });
      }
      // ------------------------------------------

      // We still return the error so that Login.ts can catch it 
      // and display the small error text under the input.
      return throwError(() => error);
    }),
  );
};