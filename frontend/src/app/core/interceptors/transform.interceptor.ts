import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { map } from 'rxjs';
import { ApiResponse } from '../../models/api-model';

export const transformInterceptor: HttpInterceptorFn = (req, next) => {
  // console.log('Request đang gửi đi:', req.url);

  return next(req).pipe(
    map((event) => {
      if (event instanceof HttpResponse) {
        const body = event.body as ApiResponse<any>;
        if (body && body.data !== undefined) {
          return event.clone({ body: body.data });
        }
      }
      return event;
    }),
  );
};
