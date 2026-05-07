import { Component, OnInit, OnDestroy, inject, signal, afterNextRender } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '@/auth/auth.service';
import { toast } from 'ngx-sonner';
import { NgIconsModule } from '@ng-icons/core';
import { OrderStatus } from '@admin/pages/orders/model/order.model';
import { SocketService } from '@core/socket/socket.service';
import { SocketEvents } from '@core/socket/socket.type';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CommonModule, NgIconsModule],
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.css'],
  host: { ngSkipHydration: 'true' },
})
export class OrderListComponent implements OnInit, OnDestroy {
  private authService = inject(AuthService);
  private socketService = inject(SocketService);
  private router = inject(Router);
  private destroy$ = new Subject<void>();

  orders = signal<any[]>([]);
  loading = signal<boolean>(false);

  readonly timelineConfig = [
    { key: 'assignedAt', label: 'Assigned', color: '#0ea5e9' },
    { key: 'pickedAt', label: 'Picked', color: '#f59e0b' },
    { key: 'shippedAt', label: 'Shipped', color: '#8b5cf6' },
    { key: 'deliveredAt', label: 'Delivered', color: '#10b981' },
    { key: 'failedAt', label: 'Failed', color: '#ec4899' },
  ];

  constructor() {
    afterNextRender(() => {
      this.socketService.connect();
      this.loadOrders();
      this.setupRealtime();
    });
  }

  ngOnInit() {}

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupRealtime() {
    this.socketService
      .onEvent<any>(SocketEvents.DELIVERY_UPDATED)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        console.log('Realtime Delivery Update:', data);
        this.orders.update((prev) =>
          prev.map((o) => {
            if (o.id !== data.order_id) return o;
            const deliveries: any[] = o.deliveries || [];
            const idx = deliveries.findIndex((d: any) => d.id === data.id);
            const updated =
              idx === -1
                ? [data, ...deliveries]
                : deliveries.map((d: any, i: number) => (i === idx ? { ...d, ...data } : d));
            return { ...o, deliveries: updated };
          }),
        );
      });

    this.socketService
      .onEvent<any>(SocketEvents.ORDER_UPDATED)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.orders.update((prev) =>
          prev.map((o) => (o.id === data.id ? { ...o, status: data.status } : o)),
        );
      });
  }

  loadOrders() {
    this.loading.set(true);
    this.authService.fetchMyOrders().subscribe({
      next: (res) => {
        this.orders.set(res?.data?.data || res?.data || res || []);
        this.loading.set(false);
      },
      error: (err) => {
        toast.error(err?.error?.message || 'Failed to load orders');
        this.loading.set(false);
      },
    });
  }

  viewDetails(orderId: string) {
    if (!orderId) return;
    this.router.navigate(['/order-history-detail', orderId]);
  }

  getStatusClass(status: string): string {
    const statusMap: { [key: string]: string } = {
      [OrderStatus.PENDING]: 'status-pending',
      [OrderStatus.PROCESSING]: 'status-processing',
      [OrderStatus.SHIPPED]: 'status-shipped',
      [OrderStatus.COMPLETED]: 'status-completed',
      [OrderStatus.CANCELLED]: 'status-cancelled',
    };
    return statusMap[status?.toUpperCase()] || 'status-default';
  }

  getTimelineProgress(order: any): number {
    const delivery = order.delivery || order.deliveries?.[0];
    if (!delivery) return 0;
    const completedSteps = this.timelineConfig.filter((c) => delivery[c.key]).length;
    return (completedSteps / this.timelineConfig.length) * 100;
  }
}
