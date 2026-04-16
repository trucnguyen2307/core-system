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
import { DeliveryType, Order, OrderStatus } from '../model/order.model';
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

  private readonly formModelDefaults = {
    order_code: '',
    total_amount: 0,
    shipping_address: '',
    delivery_type: DeliveryType.STANDARD as DeliveryType,
    status: OrderStatus.PENDING as OrderStatus,
    staff_id: null as string | null,
    user_id: '' as string,
  };

  readonly fields = computed<GenericFormField<typeof this.formModelDefaults>[]>(() => [
    {
      key: 'order_code',
      label: 'Order Code',
      type: 'text',
      readonly: true,
    },
    {
      key: 'shipping_address',
      label: 'Shipping Address',
      type: 'textarea',
      required: true,
    },
    {
      key: 'delivery_type',
      label: 'Delivery Type',
      type: 'select',
      required: true,
      options: [
        { label: 'Standard', value: DeliveryType.STANDARD },
        { label: 'Express', value: DeliveryType.EXPRESS },
      ],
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
      label: 'Assigned Staff',
      type: 'select',
      options: [
        { label: '-- Unassigned --', value: null },
        ...this.staffs().map((s) => ({ label: s.name ?? 'Unknown Staff', value: s.id })),
      ],
    },
    {
      key: 'user_id',
      label: 'Customer (Buyer)',
      type: 'select',
      readonly: true,
      options: this.users().map((u) => ({
        label: u.fullName,
        value: u.id,
      })),
    },
  ]);

  form = this.fb.group({
    order_code: [{ value: '', disabled: true }],
    total_amount: [{ value: 0, disabled: true }],
    shipping_address: ['', [Validators.required]],
    delivery_type: [DeliveryType.STANDARD, [Validators.required]],
    status: [OrderStatus.PENDING, [Validators.required]],
    staff_id: [null as string | null],
    user_id: ['', [Validators.required]],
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
    } else {
      this.router.navigate(['/admin/orders']);
    }
  }

  private loadOrderData(id: string) {
    this.loading.set(true);
    this.orderService.getById(id).subscribe({
      next: (res: any) => {
        const orderData = (res.data || res) as Order;
        console.log(orderData);
        this.currentOrder.set(orderData);

        this.form.patchValue({
          order_code: orderData.order_code,
          total_amount: orderData.total_amount,
          shipping_address: orderData.shipping_address,
          delivery_type: orderData.delivery_type,
          status: orderData.status,
          staff_id: orderData.staff?.id ?? orderData.staff_id,
          user_id: orderData.user?.id ?? orderData.user_id,
        });

        this.itemsArray.clear();
        const itemsList = orderData.order_items || [];

        itemsList.forEach((item) => {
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
      error: (err) => {
        console.error(err);
        this.loading.set(false);
      },
    });
  }

  getItemDisplay(index: number) {
    return this.itemsArray.at(index).get('product')?.value;
  }

  onSubmit() {
    if (this.form.invalid) return;

    this.loading.set(true);
    const rawData = this.form.getRawValue();

    const payload: Partial<Order> = {
      shipping_address: rawData.shipping_address ?? '',
      delivery_type: rawData.delivery_type as DeliveryType,
      status: rawData.status as OrderStatus,
      staff_id: rawData.staff_id,
      user_id: rawData.user_id as string,
    };

    this.orderService.edit(this.orderId()!, payload).subscribe({
      next: () => {
        this.loading.set(false);
        Swal.fire('Success', 'Order has been updated successfully', 'success');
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
