import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { inject } from '@angular/core';
import { ToastrService } from 'ngx-toastr';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toastr = inject(ToastrService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const message = error.error?.message || 'Đã có lỗi hệ thống xảy ra';
      const status = error.status;

      toastr.error(message, `Lỗi ${status}`, {
        enableHtml: true,
        closeButton: true,
        timeOut: 3000,
      });

      //DEBUG
      // console.group(`API Error [${req.method}] ${req.url}`);
      // console.error('Status:', status);
      // console.error('Message:', message);
      // console.error('Full Error:', error);
      // console.groupEnd();

      return throwError(() => error);
    }),
  );
};
