import { Injectable, inject } from '@angular/core';
import { BaseService } from 'src/app/core/services/base.service';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { SocketService } from '@core/socket/socket.service';
import { SocketEvents } from '@core/socket/socket.type';
import { PaginatedResponse } from '@models/pagination-model';
import { Notification } from './notification.type';

@Injectable({ providedIn: 'root' })
export class NotificationService extends BaseService {
  private readonly endpoint = '/admin/notifications';
  private socketService = inject(SocketService);

  private notifications$ = new BehaviorSubject<Notification[]>([]);
  private unreadCount$ = new BehaviorSubject<number>(0);

  public notifications = this.notifications$.asObservable();
  public unreadCount = this.unreadCount$.asObservable();

  constructor() {
    super();
    this.initSocketListener();
  }

  private initSocketListener(): void {
    const trackedEvents = [
      SocketEvents.ORDER_UPDATED,
      SocketEvents.NEW_DELIVERY,
      SocketEvents.DELIVERY_UPDATED,
    ];

    trackedEvents.forEach((eventName) => {
      this.socketService.onEvent<any>(eventName).subscribe((data) => {
        const mappedNoti = this.mapSocketDataToNotification(eventName, data);
        this.pushNewNotification(mappedNoti);
      });
    });
  }

  private mapSocketDataToNotification(event: string, data: any): Notification {
    const now = new Date().toISOString();

    // Default structure for metadata to prevent 'undefined' errors
    const metadata: Notification['metadata'] = {
      order_code: data.order_code || data.order?.order_code || 'N/A',
      order_id: data.order_id || (event === SocketEvents.ORDER_UPDATED ? data.id : data.order?.id),
      delivery_id: event === SocketEvents.ORDER_UPDATED ? undefined : Number(data.id),
    };

    const baseNoti: Notification = {
      // Ensure ID is always numeric to satisfy the Interface and Backend SQL
      id:
        typeof data.notification_id === 'number'
          ? data.notification_id
          : Math.floor(Date.now() / 1000),
      type: event,
      module: 'system',
      title: 'Notification',
      message: '',
      is_read: false,
      createdAt: now,
      updatedAt: now,
      metadata: metadata,
    };

    switch (event) {
      case SocketEvents.ORDER_UPDATED:
        baseNoti.module = 'orders';
        baseNoti.title = 'Order Status Updated';
        baseNoti.message = `Order #${metadata.order_code} is now ${data.status}`;
        break;

      case SocketEvents.NEW_DELIVERY:
        baseNoti.module = 'delivery';
        baseNoti.title = 'New Delivery Assignment';
        baseNoti.message = `New delivery task for Order #${metadata.order_code}`;
        break;

      case SocketEvents.DELIVERY_UPDATED:
        baseNoti.module = 'delivery';
        baseNoti.title = 'Delivery Progress';
        baseNoti.message = `Delivery of Order #${metadata.order_code} is ${data.status}`;
        break;

      default:
        baseNoti.message = 'A system update has occurred';
    }

    return baseNoti;
  }

  public pushNewNotification(notification: Notification): void {
    const current = this.notifications$.value;
    this.notifications$.next([notification, ...current]);
    this.unreadCount$.next(this.unreadCount$.value + 1);
  }

  paginate(params: any): Observable<PaginatedResponse<Notification>> {
    return this.getPaginated<Notification>(this.endpoint, params).pipe(
      tap((res) => {
        this.notifications$.next(res.data);
        this.unreadCount$.next(res.data.filter((n) => !n.is_read).length);
      }),
    );
  }

  markAsRead(ids: number[]): Observable<any> {
    return this.patch(this.endpoint, 'mark-as-read', { ids }).pipe(
      tap(() => {
        const currentList = this.notifications$.value;
        const updatedList = currentList.map((n) =>
          ids.includes(n.id) ? { ...n, is_read: true } : n,
        );

        this.notifications$.next(updatedList);
        this.unreadCount$.next(updatedList.filter((n) => !n.is_read).length);
      }),
    );
  }
}
