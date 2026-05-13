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
import { ClientFeedbackService } from '@client/services/feedback.service';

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
  private feedbackService = inject(ClientFeedbackService);
  private socketService = inject(SocketService);
  private destroy$ = new Subject<void>();

  order = signal<any | null>(null);
  loading = signal(true);

  activeRefundItemId = signal<number | null>(null);
  activeFeedbackItemId = signal<number | null>(null);
  selectedItemIds = signal<number[]>([]);
  submittingFeedbackItemId = signal<number | null>(null);

  showBulkRefund = signal(false);
  bulkRefundReason = '';
  bulkRefundType: 'REFUND' | 'EXCHANGE' = 'REFUND';
  bulkRefundImages = signal<{ file: File | null; url: string }[]>([]);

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

  readonly refundStatusLabels: Record<string, string | undefined> = {
    PENDING: 'Refund Pending',
    PROCESSING: 'Refund Processing',
    APPROVED: 'Refund Approved',
    COMPLETED: 'Refund Completed',
    REJECTED: 'Refund Rejected',
  };

  getRefundStatusClass(status: string): string {
    const map: Record<string, string> = {
      PENDING: 'refund-status-pending',
      PROCESSING: 'refund-status-processing',
      APPROVED: 'refund-status-approved',
      COMPLETED: 'refund-status-completed',
      REJECTED: 'refund-status-rejected',
    };
    return map[status] || '';
  }

  delivery = computed(() => {
    const o = this.order();
    return o?.deliveries?.[0] || null;
  });

  timelineProgress = computed(() => {
    const d = this.delivery();
    if (!d) return 0;
    if (d.deliveredAt || d.failedAt) return 100;
    const inProgressSteps = ['assignedAt', 'pickedAt', 'shippedAt'];
    const completed = inProgressSteps.filter((k) => d[k]).length;
    return (completed / 4) * 100; // 4 milestones total: assigned=25, picked=50, shipped=75, terminal=100
  });

  progressGradient = computed(() => {
    const d = this.delivery();
    if (!d) return 'linear-gradient(90deg, #e5e7eb, #e5e7eb)';
    if (d.deliveredAt) return 'linear-gradient(90deg, #10b981, #059669)';
    if (d.failedAt) return 'linear-gradient(90deg, #f97316, #ef4444)';
    return 'linear-gradient(90deg, #6366f1, #3b82f6)';
  });

  nextPendingStep = computed(() => {
    const d = this.delivery();
    if (!d || d.deliveredAt || d.failedAt) return null;
    return this.timelineSteps.find((s) => !d[s.key])?.key ?? null;
  });

  lastActiveStepKey = computed(() => {
    const d = this.delivery();
    if (!d || d.deliveredAt || d.failedAt) return null;
    let last: string | null = null;
    for (const s of this.timelineSteps) {
      if (d[s.key]) last = s.key;
      else break;
    }
    return last;
  });

  nextPendingStepColor = computed(() => {
    const pending = this.nextPendingStep();
    return this.timelineSteps.find((s) => s.key === pending)?.color ?? '#6366f1';
  });

  visibleTimelineSteps = computed(() => {
    const d = this.delivery();
    if (d?.failedAt) return this.timelineSteps;
    return this.timelineSteps.filter((s) => s.key !== 'failedAt');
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
            const feedbackList = this.normalizeFeedbacks(item);
            const customerFeedback = feedbackList.find((feedback: any) => !feedback.staff_id) || null;

            return {
              ...item,
              hasRefund: !!refund,
              refundReason: refund?.reason || '',
              refundType: refund?.type || 'REFUND',
              refundStatus: refund?.status || null,
              refundImages: refund?.evidence_image
                ? [{ file: null, url: refund.evidence_image }]
                : [],
              feedbacks: feedbackList,
              hasFeedback: !!customerFeedback,
              feedbackContent: customerFeedback?.comment || '',
              feedbackImages: (customerFeedback?.images || []).map(
                (url: string) => ({ file: null, url }),
              ),
              rating: customerFeedback?.rating || 5,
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

  private normalizeFeedbacks(item: any): any[] {
    if (Array.isArray(item.feedbacks)) return item.feedbacks;
    if (item.feedbacks) return [item.feedbacks];
    if (item.feedback) return [item.feedback];
    return [];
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

  toggleBulkRefund() {
    this.showBulkRefund.update((v) => !v);
    this.activeRefundItemId.set(null);
    this.activeFeedbackItemId.set(null);
  }

  onBulkFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;

    const file = input.files[0];
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Only JPG, JPEG, and PNG formats are accepted');
      input.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      this.bulkRefundImages.set([{ file, url: reader.result as string }]);
    };
    reader.readAsDataURL(file);
    input.value = '';
  }

  removeBulkImage() {
    this.bulkRefundImages.set([]);
  }

  submitBulkRefund() {
    const delivery = this.delivery();
    if (!delivery || delivery.status !== 'DELIVERED') {
      toast.error('Refund is only available after the order has been delivered');
      return;
    }

    if (!this.bulkRefundReason.trim()) {
      toast.error('Please provide a reason for the refund');
      return;
    }

    const selectedIds = this.selectedItemIds();
    if (!selectedIds.length) {
      toast.error('Please select at least one item to refund');
      return;
    }

    const formData = new FormData();
    formData.append('order_id', this.order()?.id);
    formData.append('reason', this.bulkRefundReason);
    formData.append('type', this.bulkRefundType);
    selectedIds.forEach((id) => formData.append('order_item_ids', String(id)));

    const images = this.bulkRefundImages();
    if (images.length && images[0].file) {
      formData.append('evidence_image', images[0].file);
    }

    this.orderService.createBulkRefund(formData).subscribe({
      next: () => {
        toast.success('Refund request submitted for all items');
        this.showBulkRefund.set(false);
        this.bulkRefundReason = '';
        this.bulkRefundImages.set([]);
        const orderId = this.order()?.id;
        if (orderId) this.loadOrder(orderId);
      },
      error: (err) => {
        toast.error(err?.error?.message || 'Failed to submit bulk refund');
      },
    });
  }

  toggleRefund(itemId: number) {
    this.activeRefundItemId.set(this.activeRefundItemId() === itemId ? null : itemId);
    this.activeFeedbackItemId.set(null);
  }

  toggleFeedback(itemId: number) {
    const item = (this.order()?.order_items || []).find((orderItem: any) => orderItem.id === itemId);
    if (item && !this.canFeedback(item)) {
      toast.error('Feedback is only available after the item has been delivered');
      return;
    }

    this.activeFeedbackItemId.set(this.activeFeedbackItemId() === itemId ? null : itemId);
    this.activeRefundItemId.set(null);
  }

  canFeedback(item: any): boolean {
    const orderStatus = String(this.order()?.status || '').toUpperCase();
    const itemStatus = String(item?.status || '').toUpperCase();

    return (
      ['DELIVERED', 'COMPLETED'].includes(orderStatus) ||
      ['DELIVERED', 'COMPLETE'].includes(itemStatus)
    );
  }

  toggleSelectItem(itemId: number) {
    const current = this.selectedItemIds();
    if (current.includes(itemId)) {
      this.selectedItemIds.set(current.filter((id) => id !== itemId));
    } else {
      this.selectedItemIds.set([...current, itemId]);
    }
  }

  toggleSelectAll() {
    const items = this.order()?.order_items || [];
    if (this.selectedItemIds().length === items.length) {
      this.selectedItemIds.set([]);
    } else {
      this.selectedItemIds.set(items.map((item: any) => item.id));
    }
  }

  isAllSelected = computed(() => {
    const items = this.order()?.order_items || [];
    return items.length > 0 && this.selectedItemIds().length === items.length;
  });

  submitRefund(item: any) {
    if (item.status !== 'DELIVERED') {
      toast.error('Refund is only available after the item has been delivered');
      return;
    }
    if (item.hasRefund) {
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

    const storageKey = type === 'feedback' ? 'feedbackImages' : 'refundImages';
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    const files = Array.from(input.files);

    const invalidFile = files.find((file) => !allowedTypes.includes(file.type));
    if (invalidFile) {
      toast.error('Only JPG, JPEG, and PNG formats are accepted');
      input.value = '';
      return;
    }

    if (type === 'feedback') {
      const currentImages = item[storageKey] || [];
      const remainingSlots = Math.max(0, 5 - currentImages.length);
      const selectedFiles = files.slice(0, remainingSlots);

      if (remainingSlots === 0) {
        toast.error('You can upload up to 5 feedback images');
        input.value = '';
        return;
      }

      if (files.length > remainingSlots) {
        toast.info(`Only ${remainingSlots} more feedback image(s) can be added`);
      }

      Promise.all(selectedFiles.map((file) => this.readPreview(file))).then((images) => {
        item[storageKey] = [...currentImages, ...images];
        this.order.set({ ...this.order() });
      });

      input.value = '';
      return;
    }

    const file = files[0];
    this.readPreview(file).then((image) => {
      item[storageKey] = [image];
      this.order.set({ ...this.order() });
    });

    input.value = '';
  }

  private readPreview(file: File): Promise<{ file: File; url: string }> {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve({ file, url: reader.result as string });
      reader.readAsDataURL(file);
    });
  }

  removeImage(item: any, index: number, type: 'feedback' | 'refund') {
    if (type === 'refund' && item.hasRefund) return;

    const storageKey = type === 'feedback' ? 'feedbackImages' : 'refundImages';
    item[storageKey] =
      type === 'feedback' ? (item[storageKey] || []).filter((_: any, i: number) => i !== index) : [];
    this.order.set({ ...this.order() });
  }

  submitFeedback(item: any) {
    if (item.hasFeedback) return;

    if (!this.canFeedback(item)) {
      toast.error('Feedback is only available after the item has been delivered');
      return;
    }

    const productId = item.product_id || item.product?.id;
    if (!productId) {
      toast.error('Product is missing');
      return;
    }

    const comment = String(item.feedbackContent || '').trim();
    if (!comment) {
      toast.error('Please enter your feedback');
      return;
    }

    const rating = Number(item.rating) || 0;
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      toast.error('Please select a rating from 1 to 5');
      return;
    }

    const formData = new FormData();
    formData.append('product_id', String(productId));
    formData.append('order_item_id', String(item.id));
    formData.append('rating', String(rating));
    formData.append('comment', comment);

    (item.feedbackImages || [])
      .map((image: any) => image.file)
      .filter((file: any): file is File => file instanceof File)
      .forEach((file: File) => formData.append('images', file));

    this.submittingFeedbackItemId.set(item.id);
    this.feedbackService
      .createReview(formData)
      .subscribe({
        next: (feedback) => {
          toast.success('Feedback submitted successfully');
          item.hasFeedback = true;
          item.feedbacks = [feedback, ...this.normalizeFeedbacks(item)];
          item.feedbackContent = feedback.comment || comment;
          item.rating = feedback.rating || rating;
          item.feedbackImages = (feedback.images || []).map((url: string) => ({
            file: null,
            url,
          }));
          this.activeFeedbackItemId.set(null);
          this.submittingFeedbackItemId.set(null);
          this.order.set({ ...this.order() });
        },
        error: (err) => {
          toast.error(err?.error?.message || 'Failed to submit feedback');
          this.submittingFeedbackItemId.set(null);
        },
      });
  }

  goBack() {
    this.router.navigate(['/order-history']);
  }
}
