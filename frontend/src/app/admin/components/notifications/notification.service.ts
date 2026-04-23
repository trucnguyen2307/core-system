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
    const baseNoti = {
      id: data.id || Date.now(),
      is_read: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      metadata: {
        delivery_id: data.id,
        order_id: data.order_id || data.order?.id,
        order_code: data.order_code,
      },
    };

    switch (event) {
      case SocketEvents.NEW_DELIVERY:
        return {
          ...baseNoti,
          title: 'New Delivery Assignment',
          message: `Order #${data.order?.order_code || 'N/A'} is ready at ${data.shipping_address}`,
          module: 'delivery',
          type: 'NEW_DELIVERY',
        };

      case SocketEvents.DELIVERY_UPDATED:
        return {
          ...baseNoti,
          title: 'Delivery Status Updated',
          message: `Delivery of Order #${data.order?.order_code} is now ${data.status} by ${data.staffName || data.staff_code}`,
          module: 'delivery',
          type: 'DELIVERY_UPDATE',
        };

      case SocketEvents.ORDER_UPDATED:
        console.log(data);
        return {
          ...baseNoti,
          title: 'Order Status Updated',
          message: `Order #${data.order_code || data.id} is now ${data.status} by ${data.staffName || data.staff_code}`,
          module: 'order',
          type: 'ORDER_UPDATE',
        };

      default:
        return {
          ...baseNoti,
          title: 'System Notification',
          message: 'An update has occurred in the system',
          module: 'system',
          type: 'GENERAL',
        };
    }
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
        const updated = this.notifications$.value.map((n) =>
          ids.includes(n.id) ? { ...n, is_read: true } : n,
        );
        this.notifications$.next(updated);
        const newCount = updated.filter((n) => !n.is_read).length;
        this.unreadCount$.next(newCount);
      }),
    );
  }
}
