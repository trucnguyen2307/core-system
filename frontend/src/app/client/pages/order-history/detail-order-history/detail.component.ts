import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  signal,
  computed,
  afterNextRender,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '@/auth/auth.service';
import { SocketService } from '@core/socket/socket.service';
import { SocketEvents } from '@core/socket/socket.type';
import { toast } from 'ngx-sonner';
import { NgIconsModule } from '@ng-icons/core';
import { OrderService } from '@client/services/order.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, NgIconsModule, FormsModule],
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.css'],
  host: { ngSkipHydration: 'true' },
})
export class OrderDetailComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private authService = inject(AuthService);
  private orderService = inject(OrderService);
  private socketService = inject(SocketService);
  private destroy$ = new Subject<void>();

  order = signal<any | null>(null);
  loading = signal(true);

  activeRefundItemId = signal<number | null>(null);
  activeFeedbackItemId = signal<number | null>(null);

  readonly timelineSteps = [
    { key: 'assignedAt', label: 'Assigned', color: '#3b82f6', ngIcon: 'heroCheckBadge' },
    { key: 'pickedAt', label: 'Picked Up', color: '#f59e0b', ngIcon: 'heroInboxArrowDown' },
    { key: 'shippedAt', label: 'In Transit', color: '#8b5cf6', ngIcon: 'heroTruck' },
    { key: 'deliveredAt', label: 'Delivered', color: '#10b981', ngIcon: 'heroHome' },
    { key: 'failedAt', label: 'Failed', color: '#ef4444', ngIcon: 'heroXCircle' },
  ];

  readonly statusLabels: Record<string, string> = {
    PENDING: 'Pending',
    PROCESSING: 'Confirmed',
    ASSIGNED: 'Driver Assigned',
    SHIPPED: 'In Transit',
    DELIVERED: 'Delivered',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled',
    FAILED: 'Delivery Failed',
  };

  delivery = computed(() => {
    const o = this.order();
    return o?.deliveries?.[0] || null;
  });

  timelineProgress = computed(() => {
    const d = this.delivery();
    if (!d) return 0;
    const completed = this.timelineSteps.filter((s) => d[s.key]).length;
    return (completed / this.timelineSteps.length) * 100;
  });

  constructor() {
    afterNextRender(() => {
      const id = this.route.snapshot.params['id'];
      if (id) this.loadOrder(id);
      this.setupRealtime();
    });
  }

  ngOnInit() {}

  private setupRealtime() {
    this.socketService
      .onEvent<any>(SocketEvents.DELIVERY_UPDATED)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        const current = this.order();
        if (!current || data.order_id !== current.id) return;
        this.patchDelivery(data);
      });

    this.socketService
      .onEvent<any>(SocketEvents.ORDER_UPDATED)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        const current = this.order();
        if (!current || data.id !== current.id) return;
        this.order.set({ ...current, status: data.status });
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadOrder(id: string) {
    this.loading.set(true);
    this.authService.fetchMyOrderById(id).subscribe({
      next: (res) => {
        const data = res?.data || res;
        if (data.order_items) {
          data.order_items = data.order_items.map((item: any) => {
            const refund = item.refunds && item.refunds.length > 0 ? item.refunds[0] : null;

            return {
              ...item,
              hasRefund: !!refund,
              refundReason: refund?.reason || '',
              refundType: refund?.type || 'REFUND',
              refundStatus: refund?.status || null,
              refundImages: refund?.evidence_image
                ? [{ file: null, url: refund.evidence_image }]
                : [],
              hasFeedback: !!item.feedback,
              feedbackContent: item.feedback?.content || '',
              rating: item.feedback?.rating || 5,
            };
          });
        }
        this.order.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        toast.error(err?.error?.message || 'Failed to load order');
        this.loading.set(false);
        this.router.navigate(['/order-history']);
      },
    });
  }

  private patchDelivery(data: any) {
    const current = this.order();
    if (!current) return;
    const deliveries: any[] = current.deliveries || [];
    const idx = deliveries.findIndex((d) => d.id === data.id);
    const updated =
      idx === -1
        ? [data, ...deliveries]
        : deliveries.map((d, i) => (i === idx ? { ...d, ...data } : d));
    this.order.set({ ...current, deliveries: updated });
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      PENDING: 'status-pending',
      PROCESSING: 'status-processing',
      ASSIGNED: 'status-processing',
      SHIPPED: 'status-shipped',
      DELIVERED: 'status-completed',
      COMPLETED: 'status-completed',
      CANCELLED: 'status-cancelled',
      FAILED: 'status-cancelled',
    };
    return map[status?.toUpperCase()] || 'status-default';
  }

  toggleRefund(itemId: number) {
    this.activeRefundItemId.set(this.activeRefundItemId() === itemId ? null : itemId);
    this.activeFeedbackItemId.set(null);
  }

  toggleFeedback(itemId: number) {
    this.activeFeedbackItemId.set(this.activeFeedbackItemId() === itemId ? null : itemId);
    this.activeRefundItemId.set(null);
  }

  submitRefund(item: any) {
    if (item.hasRefund && item.refundStatus !== 'REJECTED') {
      toast.error('This item already has a refund request.');
      return;
    }

    const formData = new FormData();
    formData.append('order_id', this.order()?.id);
    formData.append('order_item_id', String(item.id));
    formData.append('quantity', String(item.quantity));
    formData.append('reason', item.refundReason);
    formData.append('type', item.refundType);

    if (item.refundImages?.length && item.refundImages[0]?.file) {
      formData.append('evidence_image', item.refundImages[0].file);
    }

    this.orderService.createRefund(formData).subscribe({
      next: () => {
        toast.success('Refund request submitted successfully');
        item.hasRefund = true;
        item.refundStatus = 'PENDING';
        this.activeRefundItemId.set(null);
      },
      error: (err) => {
        toast.error(err?.error?.message || 'Failed to submit refund request');
      },
    });
  }

  onFileSelected(event: Event, item: any, type: 'feedback' | 'refund') {
    const input = event.target as HTMLInputElement;

    if (!input.files?.length) return;

    const file = input.files[0];
    const storageKey = type === 'feedback' ? 'feedbackImages' : 'refundImages';
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];

    if (!allowedTypes.includes(file.type)) {
      toast.error('Only JPG, JPEG, and PNG formats are accepted');
      input.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      item[storageKey] = [{ file, url: reader.result as string }];
      this.order.set({ ...this.order() });
    };

    reader.readAsDataURL(file);
    input.value = '';
  }

  removeImage(item: any, _index: number, type: 'feedback' | 'refund') {
    if (type === 'refund' && item.hasRefund && item.refundStatus !== 'REJECTED') return;

    const storageKey = type === 'feedback' ? 'feedbackImages' : 'refundImages';
    item[storageKey] = [];
    this.order.set({ ...this.order() });
  }

  goBack() {
    this.router.navigate(['/order-history']);
  }
}
