import { GenericFormComponent } from '@admin/components/generic-form/generic-form';
import { GenericFormField } from '@admin/components/generic-form/model/generic-form.interface';
import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';
import { Order, OrderStatus } from '../model/order.model';
import { OrderService } from '../service/order.service';
import { NgIconsModule } from '@ng-icons/core';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, GenericFormComponent, NgIconsModule],
  templateUrl: './order_detail.html',
})
export class OrderDetail {
  private fb = inject(FormBuilder);
  private orderService = inject(OrderService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  loading = signal(false);
  orderId = signal<string | null>(null);
  currentOrder = signal<Order | null>(null);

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
      label: 'Shipping Fee',
      type: 'number',
      readonly: true,
    },
    {
      key: 'total_amount',
      label: 'Total Amount',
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

  getMilestone(milestones: any[], label: string) {
    return milestones.find((m) => m.label === label);
  }

  private loadOrderData(id: string) {
    this.loading.set(true);
    this.orderService.getById(id).subscribe({
      next: (res: any) => {
        const orderData = (res.data?.data || res.data || res) as Order;
        this.currentOrder.set(orderData);

        const deliveryMethodName =
          (orderData as any).delivery_method?.name ||
          (orderData.deliveries && orderData.deliveries.length > 0
            ? `Method #${orderData.deliveries[0].delivery_method_id}`
            : 'N/A');

        this.form.patchValue({
          order_code: orderData.order_code,
          customer_name: orderData.user?.fullName || 'N/A',
          delivery_method: deliveryMethodName,
          delivery_price: orderData.delivery_price ? Number(orderData.delivery_price) : 0,
          total_amount: orderData.total_amount ? Number(orderData.total_amount) : 0,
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
    const rawData = this.form.getRawValue();

    const payload: Partial<Order> = {
      shipping_address: rawData.shipping_address ?? '',
    };

    this.orderService.edit(this.orderId()!, payload).subscribe({
      next: () => {
        this.loading.set(false);
        Swal.fire('Success', 'Shipping address updated', 'success');
        this.loadOrderData(this.orderId()!);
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
