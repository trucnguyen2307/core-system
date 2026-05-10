import { Routes } from '@angular/router';
import { authGuard } from '../auth/auth.guard';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/admin-layout').then((m) => m.AdminLayout),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'staffs',
        loadChildren: () => import('@admin/pages/staff/staff.routes').then((m) => m.STAFF_ROUTES),
      },
      {
        path: 'roles',
        loadChildren: () => import('@admin/pages/roles/roles.routes').then((m) => m.ROLE_ROUTES),
      },
      {
        path: 'permissions',
        loadChildren: () =>
          import('@admin/pages/permissions/permission.routes').then((m) => m.PERMISSION_ROUTES),
      },
      {
        path: 'products',
        loadChildren: () => import('./pages/products/product.routes').then((m) => m.PRODUCT_ROUTES),
      },
      {
        path: 'categories',
        loadChildren: () =>
          import('./pages/categories/category.routes').then((m) => m.CATEGORY_ROUTES),
      },
      {
        path: 'orders',
        loadChildren: () => import('./pages/orders/order.routes').then((m) => m.ORDER_ROUTES),
      },
      {
        path: 'orders-refund',
        loadChildren: () =>
          import('./pages/order-refunds/order-refund.routes').then((m) => m.ORDER_REFUND_ROUTES),
      },
      {
        path: 'payment-history',
        loadChildren: () =>
          import('./pages/payments/payment.routes').then((m) => m.PAYMENT_HISTORY_ROUTES),
      },
      {
        path: 'payment-methods',
        loadChildren: () =>
          import('./pages/payment-methods/payment-method.routes').then(
            (m) => m.PAYMENT_METHOD_ROUTES,
          ),
      },
      {
        path: 'payment-refunds',
        loadChildren: () =>
          import('./pages/payment-refunds/payment_refund.routes').then(
            (m) => m.PAYMENT_REFUND_ROUTES,
          ),
      },
      {
        path: 'deliveries',
        loadChildren: () =>
          import('./pages/deliverires/delivery.routes').then((m) => m.DELIVERY_ROUTES),
      },
      {
        path: 'delivery-methods',
        loadChildren: () =>
          import('./pages/delivery-method/delivery-method.routes').then((m) => m.DELIVERY_METHODS),
      },
      {
        path: 'users',
        loadChildren: () => import('./pages/users/user.routes').then((m) => m.USER_ROUTES),
      },
      {
        path: 'chats',
        loadChildren: () => import('./pages/chat/chat.routes').then((m) => m.CHAT_ROUTES),
      },
      {
        path: 'feedbacks',
        loadChildren: () =>
          import('./pages/feedbacks/feedback.routes').then((m) => m.FEEDBACK_ROUTES),
      },
      {
        path: 'profile',
        loadComponent: () => import('./pages/profile/profile').then((m) => m.ProfileComponent),
      },
      {
        path: 'articles',
        loadChildren: () => import('./pages/articles/article.routes').then((m) => m.ARTICLE_ROUTES),
      },
      {
        path: 'financial-report',
        loadChildren: () =>
          import('./pages/financial-report/financial-report.routes').then(
            (m) => m.FINANCIAL_REPORT_ROUTES,
          ),
      },
      {
        path: 'library',
        loadChildren: () => import('./pages/library/library.routes').then((m) => m.LIBRARY_ROUTES),
      },
    ],
  },
];
