import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // Admin pages phụ thuộc cookie đăng nhập (chỉ có ở browser).
  // Nếu SSR/prerender, guard/API sẽ không có cookie => dễ bị render nhầm /admin/login rồi client redirect.
  // Vì vậy để admin chạy thuần client để tránh "flash login" khi Ctrl+Shift+R.
  {
    path: 'admin/**',
    renderMode: RenderMode.Client,
  },
  {
    path: 'product-detail/:id',
    renderMode: RenderMode.Client,
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
