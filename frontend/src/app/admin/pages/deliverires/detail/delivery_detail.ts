import { GenericFormComponent } from '@admin/components/generic-form/generic-form';
import { GenericFormField } from '@admin/components/generic-form/model/generic-form.interface';
import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgIconsModule } from '@ng-icons/core';
import { DeliveryService } from '../service/delivery.service';
import Swal from 'sweetalert2';
import { DeliveryStatus } from '../model/delivery.model';

@Component({
  selector: 'app-delivery-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, GenericFormComponent, NgIconsModule],
  templateUrl: './delivery_detail.html',
})
export class DeliveryDetail {
  private fb = inject(FormBuilder);
  private deliveryService = inject(DeliveryService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  loading = signal(false);
  deliveryId = signal<number | null>(null);
  currentDelivery = signal<any | null>(null);

  private readonly formModelDefaults = {
    order_code: '',
    customer_name: '',
    customer_phone: '',
    shipping_address: '',
    delivery_status: '' as DeliveryStatus,
    fail_reson: '',
  };

  readonly fields = computed<GenericFormField<typeof this.formModelDefaults>[]>(() => {
    const currentStatus = this.form.get('delivery_status')?.value;

    return [
      {
        key: 'order_code',
        label: 'Order Reference',
        type: 'text',
        readonly: true,
      },
      {
        key: 'customer_name',
        label: 'Receiver Name',
        type: 'text',
        readonly: true,
      },
      {
        key: 'customer_phone',
        label: 'Phone Number',
        type: 'text',
        readonly: true,
      },
      {
        key: 'shipping_address',
        label: 'Shipping Address',
        type: 'text',
        readonly: true,
      },
      {
        key: 'delivery_status',
        label: 'Delivery Status',
        type: 'select',
        required: true,
        options: [
          { label: 'Assigned', value: DeliveryStatus.ASSIGNED },
          { label: 'Picked', value: DeliveryStatus.PICKED },
          { label: 'Shipping', value: DeliveryStatus.SHIPPING },
          { label: 'Delivered', value: DeliveryStatus.DELIVERED },
          { label: 'Failed', value: DeliveryStatus.FAILED },
          { label: 'Cancelled (Return to Pool)', value: DeliveryStatus.CANCELLED },
        ],
      },
      {
        key: 'fail_reson',
        label: 'Failure Reason',
        type: 'textarea',
        placeholder: 'Enter why the delivery failed...',
        required: currentStatus === DeliveryStatus.FAILED,
      },
    ];
  });

  form = this.fb.group({
    order_code: [''],
    customer_name: [''],
    customer_phone: [''],
    shipping_address: [''],
    delivery_status: ['', [Validators.required]],
    fail_reson: [''],
  });

  deliveryInfo = computed(() => {
    const d = this.currentDelivery();
    if (!d) return null;
    return {
      orderCode: d.order?.order_code,
      items: d.order?.order_items || [],
      totalAmount: d.order?.total_amount,
    };
  });

  constructor() {
    const id = this.route.snapshot.params['id'];
    if (id) {
      const numericId = Number(id);
      this.deliveryId.set(numericId);
      this.loadDeliveryData(numericId);
    }

    this.form.get('delivery_status')?.valueChanges.subscribe((status) => {
      const reasonCtrl = this.form.get('fail_reson');
      if (status === DeliveryStatus.FAILED) {
        reasonCtrl?.setValidators([Validators.required]);
      } else {
        reasonCtrl?.clearValidators();
        reasonCtrl?.setValue('');
      }
      reasonCtrl?.updateValueAndValidity();
    });
  }

  private loadDeliveryData(id: number) {
    this.loading.set(true);
    this.deliveryService.getById(id).subscribe({
      next: (res: any) => {
        const data = res.data || res;
        this.currentDelivery.set(data);

        this.form.patchValue({
          order_code: data.order?.order_code || 'N/A',
          customer_name: data.order?.user?.fullName || 'N/A',
          customer_phone: data.order?.user?.phone || 'N/A',
          shipping_address: data.shipping_address || 'N/A',
          delivery_status: data.status,
          fail_reson: data.fail_reson || '',
        });

        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onSubmit(payload: typeof this.formModelDefaults) {
    const id = this.deliveryId();
    if (!id) return;

    if (payload.delivery_status === DeliveryStatus.FAILED && !payload.fail_reson) {
      Swal.fire('Error', 'Please provide a reason for the failure', 'error');
      return;
    }

    this.loading.set(true);
    this.deliveryService.updateStatus(id, payload.delivery_status, payload.fail_reson).subscribe({
      next: () => {
        this.loading.set(false);
        Swal.fire('Success', 'Delivery updated successfully', 'success');
        this.loadDeliveryData(id);
        this.router.navigate(['/admin/deliveries']);
      },
      error: (err) => {
        this.loading.set(false);
        Swal.fire('Error', err.error?.message || 'Update failed', 'error');
      },
    });
  }

  getMilestoneTime(key: string): Date | null {
    const d = this.currentDelivery();
    if (!d) return null;
    const map: any = {
      Assigned: d.assignedAt,
      Picked: d.pickedAt,
      Shipped: d.shippedAt,
      Delivered: d.deliveredAt,
      Cancelled: d.cancelledAt,
    };
    return map[key];
  }

  onCancel() {
    this.router.navigate(['/admin/deliveries']);
  }
}
