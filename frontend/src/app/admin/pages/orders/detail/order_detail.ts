import { GenericFormComponent } from '@admin/components/generic-form/generic-form';
import { GenericFormField } from '@admin/components/generic-form/model/generic-form.interface';
import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';

import { StaffService } from '@admin/pages/staff/service/staff.service';
import { User } from '@admin/pages/users/model/user.model';
import { UserService } from '@admin/pages/users/service/user.service';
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
  private staffService = inject(StaffService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private userService = inject(UserService);

  loading = signal(false);
  staffs = signal<any[]>([]);
  users = signal<User[]>([]);
  orderId = signal<string | null>(null);
  currentOrder = signal<Order | null>(null);
  private actualStaffId = signal<string | null>(null);

  currentUser = computed(() => {
    const data = localStorage.getItem('user_data');
    return data ? JSON.parse(data) : null;
  });

  private readonly formModelDefaults = {
    order_code: '',
    total_amount: 0,
    shipping_address: '',
    status: OrderStatus.PENDING as OrderStatus,
    staff_id: '',
    delivery_staff: '',
    user_id: '',
  };

  readonly fields = computed<GenericFormField<typeof this.formModelDefaults>[]>(() => [
    {
      key: 'order_code',
      label: 'Order Code',
      type: 'text',
      readonly: true,
    },
    {
      key: 'total_amount',
      label: 'Total Amount',
      type: 'number',
      readonly: true,
    },
    {
      key: 'shipping_address',
      label: 'Shipping Address',
      type: 'text',
      required: true,
    },
    {
      key: 'status',
      label: 'Order Status',
      type: 'select',
      required: true,
      options: [
        { label: 'Pending', value: OrderStatus.PENDING },
        { label: 'Processing', value: OrderStatus.PROCESSING },
        { label: 'Shipped', value: OrderStatus.SHIPPED },
        { label: 'Delivered', value: OrderStatus.DELIVERED },
        { label: 'Complete', value: OrderStatus.COMPLETE },
        { label: 'Cancelled', value: OrderStatus.CANCELLED },
      ],
    },
    {
      key: 'staff_id',
      label: 'Order Handler',
      type: 'text',
      readonly: true,
    },
    {
      key: 'delivery_staff',
      label: 'Shipper',
      type: 'text',
      readonly: true,
    },
    {
      key: 'user_id',
      label: 'Customer',
      type: 'text',
      readonly: true,
    },
  ]);

  form = this.fb.group({
    order_code: [{ value: '', disabled: true }],
    total_amount: [{ value: 0, disabled: true }],
    shipping_address: ['', [Validators.required]],
    status: [OrderStatus.PENDING, [Validators.required]],
    staff_id: [{ value: '', disabled: true }],
    delivery_staff: [{ value: '', disabled: true }],
    user_id: [{ value: '', disabled: true }],
    items: this.fb.array([]),
  });

  get itemsArray() {
    return this.form.get('items') as FormArray;
  }

  constructor() {
    this.staffService.paginate({ page: 1, limit: 1000 }).subscribe({
      next: (res) => this.staffs.set(res.data),
    });

    this.userService.paginate({ page: 1, limit: 1000 }).subscribe({
      next: (res: any) => this.users.set(res.data),
    });

    const id = this.route.snapshot.params['id'];
    if (id) {
      this.orderId.set(id);
      this.loadOrderData(id);
    }

    this.form.get('status')?.valueChanges.subscribe(() => {
      const user = this.currentUser();
      if (user) {
        this.actualStaffId.set(user.id);
        this.form.patchValue({
          staff_id: user.name || user.fullName || 'Current User',
        });
      }
    });
  }

  getLatestDelivery(order: Order) {
    if (!order?.deliveries || !Array.isArray(order.deliveries) || !order.deliveries.length)
      return null;
    return [...order.deliveries].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )[0];
  }

  getItemDisplay(index: number) {
    return this.itemsArray.at(index).get('product')?.value;
  }

  private loadOrderData(id: string) {
    this.loading.set(true);
    this.orderService.getById(id).subscribe({
      next: (res: any) => {
        const orderData = (res.data?.data || res.data || res) as Order;
        this.currentOrder.set(orderData);

        const latestDelivery = this.getLatestDelivery(orderData);
        const shipperName = latestDelivery?.staff?.name || 'Not Assigned';

        const customer = this.users().find((u) => u.id === orderData.user_id);
        const customerName = customer
          ? customer.fullName
          : orderData.user?.fullName || 'Unknown Customer';

        this.actualStaffId.set(orderData.staff_id);

        this.form.patchValue({
          order_code: orderData.order_code,
          total_amount: orderData.total_amount,
          shipping_address: orderData.shipping_address,
          status: orderData.status,
          staff_id: orderData.staff?.name || 'Unassigned',
          delivery_staff: shipperName,
          user_id: customerName,
        });

        this.itemsArray.clear();
        (orderData.order_items || []).forEach((item) => {
          this.itemsArray.push(
            this.fb.group({
              product_id: [item.product_id],
              quantity: [item.quantity, [Validators.required, Validators.min(1)]],
              status: [item.status || 'COMPLETE', Validators.required],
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
      status: rawData.status as OrderStatus,
      staff_id: this.actualStaffId(),
      user_id: this.currentOrder()?.user_id ?? '',
    };

    this.orderService.edit(this.orderId()!, payload).subscribe({
      next: () => {
        this.loading.set(false);
        Swal.fire('Success', 'Order updated successfully', 'success');
        this.router.navigate(['/admin/orders']);
      },
      error: () => {
        this.loading.set(false);
        Swal.fire('Error', 'Failed to update order', 'error');
      },
    });
  }

  onCancel() {
    this.router.navigate(['/admin/orders']);
  }
}
