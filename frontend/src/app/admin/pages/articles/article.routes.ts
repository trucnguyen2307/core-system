import { Routes } from '@angular/router';
import { ArticleList } from './list/article_list';
import { ArticleDetail } from './detail/article_detail';

export const ARTICLE_ROUTES: Routes = [
  {
    path: '',
    component: ArticleList,
  },
  {
    path: 'create',
    component: ArticleDetail,
  },
  {
    path: 'edit/:id',
    component: ArticleDetail,
  },
];
