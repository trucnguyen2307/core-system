import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../../auth/auth.service'; // Kiểm tra lại đường dẫn này cho đúng với máy bạn

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.getAccessToken();
console.log('--- INTERCEPTOR ĐANG CHẠY ---');
  console.log('URL của request:', req.url);
  console.log('Token lấy được:', token);
  // Nếu có Token trong localStorage, dán nó vào Header Authorization
  if (token) {
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    return next(authReq);
  }

  // Nếu không có (ví dụ lúc đang ở trang Login), cứ để nó đi tự nhiên
  return next(req);
};