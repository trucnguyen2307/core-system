/* src/app/admin/layouts/admin-layout.component.ts */
import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../components/sidebar/sidebar';
import { NotificationList } from '../components/notifications/notifications_list';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, NotificationList],
  templateUrl: './admin-layout.html',
})
export class AdminLayout {}
