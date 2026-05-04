import { Routes } from '@angular/router';
import { BlogList } from './list/blog_list';
import { BlogDetail } from './detail/blog_detail';

export const BLOG_ROUTES: Routes = [
  {
    path: '',
    component: BlogList,
  },
  {
    path: 'create',
    component: BlogDetail,
  },
  {
    path: 'edit/:id',
    component: BlogDetail,
  },
];
