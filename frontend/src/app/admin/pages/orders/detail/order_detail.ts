import { Component, computed, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';
import { Order, OrderStatus } from '../model/order.model';
import { OrderService } from '../service/order.service';
import { GenericFormComponent } from '@admin/components/generic-form/generic-form';
import { GenericFormField } from '@admin/components/generic-form/model/generic-form.interface';
import { NgIconsModule } from '@ng-icons/core';
import { SocketService } from '@core/socket/socket.service';
import { Subject, takeUntil } from 'rxjs';
import { SocketEvents } from '@core/socket/socket.type';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, GenericFormComponent, NgIconsModule],
  templateUrl: './order_detail.html',
  styles: [
    `
      .icon-pending-admin {
        position: relative;
      }
      .icon-pending-admin::after {
        content: '';
        position: absolute;
        inset: -6px;
        border-radius: 50%;
        background: var(--ping-color, #6366f1);
        opacity: 0.25;
        animation: admin-icon-ping 1.6s ease-out infinite;
      }
      @keyframes admin-icon-ping {
        0% {
          transform: scale(1);
          opacity: 0.25;
        }
        70%,
        100% {
          transform: scale(1.55);
          opacity: 0;
        }
      }
      .tl-connector {
        width: 2px;
        flex: 1;
        min-height: 40px;
        margin: 3px 0;
      }
      .tl-connector-done {
        background: var(--c, #10b981);
        border-radius: 9999px;
      }
      .tl-connector-future {
        background-image: repeating-linear-gradient(
          to bottom,
          #cbd5e1 0px,
          #cbd5e1 4px,
          transparent 4px,
          transparent 9px
        );
      }
      .tl-connector-flowing {
        background-image: repeating-linear-gradient(
          to bottom,
          var(--c, #6366f1) 0px,
          var(--c, #6366f1) 5px,
          transparent 5px,
          transparent 11px
        );
        background-size: 2px 22px;
        animation: admin-connector-flow 0.65s linear infinite;
        mask-image: linear-gradient(to bottom, transparent 0%, rgba(0, 0, 0, 0.45) 40%, black 100%);
        -webkit-mask-image: linear-gradient(
          to bottom,
          transparent 0%,
          rgba(0, 0, 0, 0.45) 40%,
          black 100%
        );
      }
      @keyframes admin-connector-flow {
        from {
          background-position: 0 0;
        }
        to {
          background-position: 0 22px;
        }
      }
    `,
  ],
})
export class OrderDetail implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private orderService = inject(OrderService);
  private socketService = inject(SocketService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  private destroy$ = new Subject<void>();

  loading = signal(false);
  orderId = signal<string | null>(null);
  currentOrder = signal<Order | null>(null);

  ngOnInit() {
    const id = this.orderId();

    // DELIVERY REALTIME (timeline)
    this.socketService
      .onEvent<any>(SocketEvents.DELIVERY_UPDATED)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        if (data.order_id === id) {
          this.handleDeliveryRealtime(data);
        }
      });

    // ORDER STATUS REALTIME
    this.socketService
      .onEvent<any>(SocketEvents.ORDER_UPDATED)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        if (data.id === id) {
          this.handleOrderRealtime(data);
        }
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private handleDeliveryRealtime(data: any) {
    const order = this.currentOrder();
    if (!order) return;

    let deliveries = order.deliveries || [];

    const index = deliveries.findIndex((d) => d.id === data.id);

    if (index === -1) {
      deliveries = [data, ...deliveries];
    } else {
      deliveries[index] = {
        ...deliveries[index],
        ...data,
      };
    }

    this.currentOrder.set({
      ...order,
      deliveries: [...deliveries],
    });
  }

  private handleOrderRealtime(data: any) {
    const order = this.currentOrder();
    if (!order) return;

    this.currentOrder.set({
      ...order,
      status: data.status,
    });

    this.form.patchValue({
      status: data.status,
    });
  }

  additionalData = computed(() => {
    const order = this.currentOrder();
    if (!order) return null;

    return {
      customer: order.user,
      items: order.order_items || [],
      deliveryHistory: (order.deliveries || [])
        .map((d) => ({
          status: d.status,
          staff: d.staff_code,
          address: d.shipping_address,
          reason: d.fail_reason,
          note: d.note,
          milestones: [
            { label: 'Assigned At', time: d.assignedAt },
            { label: 'Picked At', time: d.pickedAt },
            { label: 'Shipped At', time: d.shippedAt },
            { label: 'Delivered At', time: d.deliveredAt },
            { label: 'Failed At', time: d.failedAt },
          ].filter((m) => m.time !== null),
        }))
        .sort((a, b) => {
          const timeA = a.milestones[0]?.time ? new Date(a.milestones[0].time).getTime() : 0;
          const timeB = b.milestones[0]?.time ? new Date(b.milestones[0].time).getTime() : 0;
          return timeB - timeA;
        }),
    };
  });

  private readonly formModelDefaults = {
    order_code: '',
    total_amount: 0,
    shipping_address: '',
    delivery_price: 0,
    delivery_method: '',
    status: OrderStatus.PENDING as OrderStatus,
    customer_name: '',
  };

  readonly fields = computed<GenericFormField<typeof this.formModelDefaults>[]>(() => [
    {
      key: 'order_code',
      label: 'Order Code',
      type: 'text',
      readonly: true,
    },
    {
      key: 'customer_name',
      label: 'Customer Name',
      type: 'text',
      readonly: true,
    },
    {
      key: 'delivery_method',
      label: 'Delivery Method',
      type: 'text',
      readonly: true,
    },
    {
      key: 'delivery_price',
      label: 'Shipping Fee (USD)',
      type: 'number',
      readonly: true,
    },
    {
      key: 'total_amount',
      label: 'Total Amount (USD)',
      type: 'number',
      readonly: true,
    },
    {
      key: 'status',
      label: 'Order Status',
      type: 'text',
      readonly: true,
    },
    {
      key: 'shipping_address',
      label: 'Shipping Address',
      type: 'text',
      required: true,
    },
  ]);

  form = this.fb.group({
    order_code: [{ value: '', disabled: true }],
    customer_name: [{ value: '', disabled: true }],
    total_amount: [{ value: 0, disabled: true }],
    delivery_method: [{ value: '', disabled: true }],
    delivery_price: [{ value: 0, disabled: true }],
    status: [{ value: '', disabled: true }],
    shipping_address: ['', [Validators.required]],
    items: this.fb.array([]),
  });

  get itemsArray() {
    return this.form.get('items') as FormArray;
  }

  constructor() {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.orderId.set(id);
      this.loadOrderData(id);
    }
  }

  getItemDisplay(index: number) {
    const control = this.itemsArray.at(index);
    return control ? control.get('product')?.value : null;
  }

  readonly deliveryTimelineSteps = [
    { label: 'Carrier Assigned', key: 'Assigned At', color: '#6366f1', icon: 'heroUserPlus' },
    { label: 'Package Collected', key: 'Picked At', color: '#f59e0b', icon: 'heroCube' },
    { label: 'In Transit', key: 'Shipped At', color: '#8b5cf6', icon: 'heroPaperAirplane' },
    { label: 'Delivery Confirmed', key: 'Delivered At', color: '#10b981', icon: 'heroCheckBadge' },
  ];

  getMilestone(milestones: any[], label: string) {
    return milestones.find((m) => m.label === label);
  }

  getNextPendingStep(milestones: any[], deliveryStatus: string): string | null {
    if (deliveryStatus === 'DELIVERED' || deliveryStatus === 'FAILED') return null;
    const done = new Set(milestones.map((m: any) => m.label));
    return this.deliveryTimelineSteps.find((s) => !done.has(s.key))?.key ?? null;
  }

  isLastActiveStep(milestones: any[], stepKey: string, deliveryStatus: string): boolean {
    if (deliveryStatus === 'DELIVERED' || deliveryStatus === 'FAILED') return false;
    const done = new Set(milestones.map((m: any) => m.label));
    let lastDone: string | null = null;
    for (const s of this.deliveryTimelineSteps) {
      if (done.has(s.key)) lastDone = s.key;
      else break;
    }
    return lastDone === stepKey;
  }

  getNextPendingStepColor(milestones: any[], deliveryStatus: string): string {
    const key = this.getNextPendingStep(milestones, deliveryStatus);
    return this.deliveryTimelineSteps.find((s) => s.key === key)?.color ?? '#6366f1';
  }

  private loadOrderData(id: string) {
    this.loading.set(true);
    this.orderService.getById(id).subscribe({
      next: (res: any) => {
        const orderData = (res.data?.data || res.data || res) as Order;
        this.currentOrder.set(orderData);

        const deliveryMethodName =
          (orderData as any).delivery_method?.name ||
          (orderData.deliveries?.[0]
            ? `Method #${orderData.deliveries[0].delivery_method_id}`
            : 'N/A');

        this.form.patchValue({
          order_code: orderData.order_code,
          customer_name: orderData.user?.fullName || 'N/A',
          delivery_method: deliveryMethodName,
          delivery_price: Number(orderData.delivery_price || 0),
          total_amount: Number(orderData.total_amount || 0),
          status: orderData.status,
          shipping_address: orderData.shipping_address ?? '',
        });

        this.itemsArray.clear();
        (orderData.order_items || []).forEach((item) => {
          this.itemsArray.push(
            this.fb.group({
              product_id: [item.product_id],
              quantity: [item.quantity],
              status: [item.status],
              product: [item.product],
            }),
          );
        });

        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onSubmit() {
    if (this.form.invalid) return;

    this.loading.set(true);

    const payload: Partial<Order> = {
      shipping_address: this.form.getRawValue().shipping_address ?? '',
    };

    this.orderService.edit(this.orderId()!, payload).subscribe({
      next: () => {
        this.loading.set(false);
        Swal.fire('Success', 'Shipping address updated', 'success');
      },
      error: () => {
        this.loading.set(false);
        Swal.fire('Error', 'Update failed', 'error');
      },
    });
  }

  onCancel() {
    this.router.navigate(['/admin/orders']);
  }
}
