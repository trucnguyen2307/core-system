import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';

import { GenericFormComponent } from '@admin/components/generic-form/generic-form';
import { GenericFormField } from '@admin/components/generic-form/model/generic-form.interface';

import { PaymentService } from '../service/payment.service';

@Component({
  selector: 'app-payment-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, GenericFormComponent],
  templateUrl: './payment_history_detail.html',
})
export class PaymentDetailComponent {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(PaymentService);

  loading = signal(false);
  paymentId = signal<string | null>(null);

  readonly breadcrumbs = [
    { label: 'Payment History', link: '/admin/payment-history' },
    { label: 'Payment Details' },
  ];

  readonly fields: GenericFormField[] = [
    {
      key: 'order_code',
      label: 'Order Code',
      type: 'text',
      readonly: true,
    },
    {
      key: 'payment_method',
      label: 'Payment Method',
      type: 'text',
      readonly: true,
    },
    {
      key: 'amount',
      label: 'Amount',
      type: 'text',
      readonly: true,
    },
    {
      key: 'transaction_code',
      label: 'Transaction Code',
      type: 'text',
      readonly: true,
    },
    {
      key: 'createdAt',
      label: 'Payment Date',
      type: 'text',
      readonly: true,
    },
    {
      key: 'status',
      label: 'Payment Status',
      type: 'select',
      required: true,
      options: [
        { label: 'Success', value: 'SUCCESS' },
        { label: 'Pending', value: 'PENDING' },
        { label: 'Failed', value: 'FAILED' },
        { label: 'Refunded', value: 'REFUNDED' },
      ],
    },
  ];

  form = this.fb.group({
    order_code: [''],
    payment_method: [''],
    amount: [''],
    transaction_code: [''],
    createdAt: [''],
    status: ['', Validators.required],
  });

  private readonly usd = (val: number | string) =>
    `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(Number(val ?? 0))} $`;

  constructor() {
    const id = this.route.snapshot.params['id'];

    if (id) {
      this.paymentId.set(id);
      this.loadData(id);
    }
  }

  private loadData(id: string) {
    this.loading.set(true);

    this.service.getById(id).subscribe({
      next: (res: any) => {
        const data = res?.data || res;

        this.form.patchValue({
          order_code: data.order?.order_code || '—',
          payment_method: data.payment_method?.name || '—',
          amount: this.usd(data.amount),
          transaction_code: data.transaction_code || '—',
          createdAt: new Date(data.createdAt).toLocaleDateString('vi-VN'),
          status: data.status,
        });

        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);

        Swal.fire({
          title: 'Error',
          text: 'Failed to load payment details',
          icon: 'error',
          confirmButtonColor: '#000',
        });
      },
    });
  }

  onSubmit(payload: any) {
    const id = this.paymentId();

    if (!id) return;

    this.loading.set(true);

    this.service.edit(id, { status: payload.status }).subscribe({
      next: () => {
        this.loading.set(false);

        Swal.fire({
          title: 'Success',
          text: 'Payment status updated successfully',
          icon: 'success',
          confirmButtonColor: '#000',
        });
      },
      error: (err: any) => {
        this.loading.set(false);

        Swal.fire({
          title: 'Error',
          text: err.error?.message || 'Failed to update payment status',
          icon: 'error',
          confirmButtonColor: '#000',
        });
      },
    });
  }

  onCancel() {
    this.router.navigate(['/admin/payment-history']);
  }
}
