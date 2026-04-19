import { Routes } from '@angular/router';

export const CLIENT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./layout/main-layout/main-layout.component').then((m) => m.MainLayoutComponent),
    children: [
      {
        path: '', // Để rỗng tức là mặc định vào localhost:4200 sẽ nạp trang này
        loadComponent: () =>
          import('./pages/home-page/homepage.component').then((m) => m.HomepageComponent),
      },
    ],
  },
];
