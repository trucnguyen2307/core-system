import { Routes } from '@angular/router';
import { FeedbackList } from './list/feedback_list';
import { FeedbackDetail } from './detail/feedback_detail';

export const FEEDBACK_ROUTES: Routes = [
  {
    path: '',
    component: FeedbackList,
    title: 'Feedback Management',
  },
  {
    path: 'create',
    component: FeedbackDetail,
    title: 'Create Feedback',
  },
  {
    path: 'reply/:id',
    component: FeedbackDetail,
    title: 'Reply Feedback',
  },
  {
    path: 'edit/:id',
    component: FeedbackDetail,
    title: 'Update Feedback',
  },
];
