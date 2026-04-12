import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, Location } from '@angular/common';
import { ToastrService } from 'ngx-toastr';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toastr = inject(ToastrService);
  const platformId = inject(PLATFORM_ID);
  const location = inject(Location);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (!isPlatformBrowser(platformId)) return throwError(() => error);

      const status = error.status;
      const serverMessage = error.error?.message;

      if (status === 403) {
        location.back();
        return throwError(() => error);
      }

      if (
        serverMessage === 'JWT_EXPIRED' ||
        (req.url.includes('/admin/auth/me') && status === 401)
      ) {
        return throwError(() => error);
      }

      if (req.url.includes('/admin/auth/refresh') && status === 401) {
        toastr.error('Phiên làm việc đã hết hạn, vui lòng đăng nhập lại');
        return throwError(() => error);
      }

      if (req.url.includes('/admin/auth/login') && status === 401) {
        toastr.error('Tài khoản hoặc mật khẩu không chính xác');
        return throwError(() => error);
      }

      if (status !== 401) {
        toastr.error(serverMessage || 'Đã có lỗi hệ thống xảy ra');
      }

      return throwError(() => error);
    }),
  );
};
