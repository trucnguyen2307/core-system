import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'admin/**',
    renderMode: RenderMode.Client,
  },
  {
    path: 'product-detail/:id',
    renderMode: RenderMode.Client,
  },
  {
    path: 'articles/:id',
    renderMode: RenderMode.Client,
  },
  {
    path: 'order-history-detail/:id',
    renderMode: RenderMode.Client,
  },
  {
    path: 'reset-password',
    renderMode: RenderMode.Client,
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
