import { clientGuestGuard } from '@/auth/client-guest.guard';
import { Routes } from '@angular/router';

export const CLIENT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./layout/main-layout/main-layout.component').then((m) => m.MainLayoutComponent),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./pages/home-page/homepage.component').then((m) => m.HomepageComponent),
      },
      {
        path: 'product-category',
        loadComponent: () =>
          import('./pages/product-category/product-category.component').then(
            (m) => m.ProductCategoryComponent,
          ),
      },
      {
        path: 'product-detail/:id',
        loadComponent: () =>
          import('./pages/product-detail/product-detail.component').then(
            (m) => m.ProductDetailComponent,
          ),
      },
      {
        path: 'login',
        canActivate: [clientGuestGuard],
        loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent),
      },
      {
        path: 'about',
        loadComponent: () =>
          import('./pages/about/about-page.component').then((m) => m.AboutPageComponent),
      },
      {
        path: 'contact',
        loadComponent: () =>
          import('./pages/contact/contact-page.component').then((m) => m.ContactPageComponent),
      },
    ],
  },
];
