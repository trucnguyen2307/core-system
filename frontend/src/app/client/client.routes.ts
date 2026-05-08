import { authGuard } from '@/auth/auth.guard';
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
        path: 'articles/:id',
        loadComponent: () =>
          import('./pages/article-detail/article-detail.component').then(
            (m) => m.ArticleDetailComponent,
          ),
      },
      {
        path: 'cart',
        canActivate: [authGuard],
        loadComponent: () => import('./pages/cart/cart.component').then((m) => m.CartComponent),
      },
      {
        path: 'checkout',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./pages/checkout/checkout.component').then((m) => m.CheckoutComponent),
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
      {
        path: 'profile',
        loadComponent: () =>
          import('./pages/profile/profile.component').then((m) => m.ProfileComponent),
      },
      {
        path: 'order-history',
        loadComponent: () =>
          import('./pages/order-history/list-order-history/list.component').then(
            (m) => m.OrderListComponent,
          ),
      },
      {
        path: 'order-history-detail/:id',
        loadComponent: () =>
          import('./pages/order-history/detail-order-history/detail.component').then(
            (m) => m.OrderDetailComponent,
          ),
      },
      {
        path: 'reset-password',
        loadComponent: () =>
          import('./pages/reset-password/reset-password.component').then(
            (m) => m.ResetPasswordComponent,
          ),
      },
    ],
  },
];
