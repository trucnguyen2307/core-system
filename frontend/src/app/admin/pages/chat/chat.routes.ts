import { Routes } from '@angular/router';
import { ChatListComponent } from './list/chat-list';

export const CHAT_ROUTES: Routes = [
  {
    path: '',
    component: ChatListComponent,
    title: 'Chat List',
  },
  //   {
  //     path: 'details/:id',
  //     component: ChatDetailComponent,
  //     title: 'Chat Details',
  //   },
];
