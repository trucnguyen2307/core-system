import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { NotificationService } from './notification.service';
import { Observable, take } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { Notification } from './notification.type';

@Component({
  selector: 'app-notification-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notifications_list.html',
})
export class NotificationList implements OnInit {
  showDropdown = false;
  public notiService = inject(NotificationService);
  private router = inject(Router);

  ngOnInit(): void {
    this.fetchNotifications({ page: 1, limit: 10 }).subscribe();
  }

  /**
   * Fetches paginated notifications from the service
   */
  fetchNotifications: (params: {
    page: number;
    limit: number;
  }) => Observable<PaginatedResponse<Notification>> = (params) => this.notiService.paginate(params);

  /**
   * Toggles the visibility of the notification dropdown
   */
  toggleDropdown(): void {
    this.showDropdown = !this.showDropdown;
  }

  /**
   * Handles navigation and read status based on notification module and metadata
   */
  handleNotificationClick(notification: Notification): void {
    if (!notification.is_read) {
      this.notiService.markAsRead([notification.id]).subscribe();
    }

    console.log('--- Debug Notification Click ---');
    console.log('ID của Notification (phải là số):', notification.id);
    console.log('ID của Order (phải là UUID):', notification.metadata?.order_id);

    const metadata = notification.metadata;
    const module = notification.module?.toLowerCase();

    if (module === 'orders' && metadata?.order_id) {
      this.router.navigate(['/admin/orders/edit', metadata.order_id]);
    } else if (module === 'delivery' && metadata?.delivery_id) {
      this.router.navigate(['/admin/deliveries/edit', metadata.delivery_id]);
    } else if (metadata?.order_id) {
      this.router.navigate(['/admin/orders/edit', metadata.order_id]);
    }

    this.showDropdown = false;
  }

  /**
   * Marks all currently loaded notifications as read
   */
  markAllAsRead(): void {
    this.notiService.notifications.pipe(take(1)).subscribe((notifications) => {
      const unreadIds = notifications.filter((n) => !n.is_read).map((n) => n.id);

      if (unreadIds.length > 0) {
        this.notiService.markAsRead(unreadIds).subscribe();
      }
    });
  }

  /**
   * Returns CSS classes for styling based on the module type
   */
  getModuleClass(module: string): string {
    switch (module?.toLowerCase()) {
      case 'orders':
        return 'text-orange-500 bg-orange-50';
      case 'delivery':
        return 'text-emerald-500 bg-emerald-50';
      default:
        return 'text-blue-500 bg-blue-50';
    }
  }
}
