import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';

import { GenericFormComponent } from '@admin/components/generic-form/generic-form';
import { GenericFormField } from '@admin/components/generic-form/model/generic-form.interface';

import { PaymentMethodService } from '../service/payment-method.service';

@Component({
  selector: 'app-payment-method-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, GenericFormComponent],
  templateUrl: './payment-method-detail.html',
})
export class PaymentMethodDetailComponent {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(PaymentMethodService);

  loading = signal(false);
  methodId = signal<number | null>(null);

  readonly breadcrumbs = [
    { label: 'Payment Methods', link: '/admin/payment-methods' },
    { label: 'Payment Method Details' },
  ];

  readonly fields: GenericFormField[] = [
    {
      key: 'sort',
      label: 'Sort Order',
      type: 'number',
      required: true,
    },
    {
      key: 'code',
      label: 'Code',
      type: 'text',
      readonly: true,
    },
    {
      key: 'name',
      label: 'Name',
      type: 'text',
      required: true,
    },
    {
      key: 'is_active',
      label: 'Status',
      type: 'select',
      required: true,
      options: [
        { label: 'Active', value: true },
        { label: 'Inactive', value: false },
      ],
    },
  ];

  form = this.fb.group({
    code: [''],
    name: ['', Validators.required],
    sort: [1, Validators.required],
    is_active: [true, Validators.required],
    createdAt: [''],
    updatedAt: [''],
  });

  constructor() {
    const id = this.route.snapshot.params['id'];

    if (id) {
      this.methodId.set(Number(id));
      this.loadData(Number(id));
    }
  }

  private loadData(id: number) {
    this.loading.set(true);

    this.service.getById(id).subscribe({
      next: (res: any) => {
        const data = res?.data || res;

        this.form.patchValue({
          code: data.code || '—',
          name: data.name || '',
          sort: data.sort ?? 1,
          is_active: data.is_active,
          createdAt: data.createdAt ? new Date(data.createdAt).toLocaleDateString('vi-VN') : '—',
          updatedAt: data.updatedAt ? new Date(data.updatedAt).toLocaleDateString('vi-VN') : '—',
        });

        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);

        Swal.fire({
          title: 'Error',
          text: 'Failed to load payment method details',
          icon: 'error',
          confirmButtonColor: '#000',
        });
      },
    });
  }

  onSubmit(payload: any) {
    const id = this.methodId();

    if (!id) return;

    this.loading.set(true);

    this.service.edit(id, payload).subscribe({
      next: () => {
        this.loading.set(false);

        Swal.fire({
          title: 'Success',
          text: 'Payment method updated successfully',
          icon: 'success',
          confirmButtonColor: '#000',
        });
      },
      error: (err: any) => {
        this.loading.set(false);

        Swal.fire({
          title: 'Error',
          text: err.error?.message || 'Update failed',
          icon: 'error',
          confirmButtonColor: '#000',
        });
      },
    });
  }

  onCancel() {
    this.router.navigate(['/admin/payment-methods']);
  }
}
