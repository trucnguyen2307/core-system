import { Routes } from '@angular/router';

export const CLIENT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./layout/main-layout/main-layout.component').then((m) => m.MainLayoutComponent),
    children: [
      {
        path: '', // 👈 Gốc rỗng
        pathMatch: 'full',
        // Đảm bảo trỏ đúng về trang chủ
        loadComponent: () =>
          import('./pages/home-page/homepage.component').then((m) => m.HomepageComponent),
      },
      {
        path: 'product-category', // 👈 URL danh mục
        // Đảm bảo trỏ đúng về trang danh mục
        loadComponent: () =>
          import('./pages/product-category/product-category.component').then(
            (m) => m.ProductCategoryComponent,
          ),
      },
      {
        path: 'login',
        loadComponent: () =>
          // Neo nhớ trỏ lại đường dẫn thư mục login cho đúng với project của bạn nhé!
          import('./pages/login/login.component').then((m) => m.LoginComponent),
      },
    ],
  },
];
