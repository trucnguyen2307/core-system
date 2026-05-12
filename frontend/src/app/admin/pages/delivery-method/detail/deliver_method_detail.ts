import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { GenericFormComponent } from '@admin/components/generic-form/generic-form';
import { GenericFormField } from '@admin/components/generic-form/model/generic-form.interface';
import Swal from 'sweetalert2';
import { DeliveryMethodService } from '../service/delivery_method.service';

@Component({
  selector: 'app-delivery-method-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, GenericFormComponent],
  templateUrl: './delivery_method_detail.html',
})
export class DeliveryMethodDetail {
  private fb = inject(FormBuilder);
  private deliveryMethodService = inject(DeliveryMethodService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  loading = signal(false);
  isEdit = signal(false);
  methodId = signal<number | null>(null);

  private readonly formModelDefaults = {
    code: '',
    name: '',
    price: 0,
    estimated_time: '',
    is_active: true,
  };

  readonly fields = computed<GenericFormField<typeof this.formModelDefaults>[]>(() => [
    {
      key: 'code',
      label: 'Method Code',
      type: 'text',
      required: true,
      placeholder: 'e.g. EXPRESS_DELIVERY',
      readonly: this.isEdit(),
    },
    {
      key: 'name',
      label: 'Method Name',
      type: 'text',
      required: true,
      placeholder: 'e.g. Express Shipping',
    },
    {
      key: 'price',
      label: 'Shipping Price (USD)',
      type: 'number',
      required: true,
      placeholder: 'Enter shipping cost',
    },
    {
      key: 'estimated_time',
      label: 'Estimated Delivery Time',
      type: 'text',
      required: true,
      placeholder: 'e.g. 2-3 business days',
    },
    {
      key: 'is_active',
      label: 'Active Status',
      type: 'select',
      options: [
        { label: 'Active', value: true },
        { label: 'Inactive', value: false },
      ],
    },
  ]);

  form = this.fb.group({
    code: ['', [Validators.required, Validators.maxLength(20)]],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    price: [0, [Validators.required, Validators.min(0)]],
    estimated_time: ['', [Validators.required, Validators.maxLength(100)]],
    is_active: [true],
  });

  constructor() {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.isEdit.set(true);
      this.methodId.set(Number(id));
      this.loadMethodData(Number(id));
    }
  }

  private loadMethodData(id: number) {
    this.loading.set(true);
    this.deliveryMethodService.getById(id).subscribe({
      next: (res: any) => {
        const data = res.data?.data || res.data || res;
        this.form.patchValue({
          code: data.code,
          name: data.name,
          price: Number(data.price),
          estimated_time: data.estimated_time,
          is_active: data.is_active,
        });
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onSubmit(payload: any) {
    this.loading.set(true);

    const finalPayload = { ...payload };

    if (finalPayload.price) {
      finalPayload.price = Number(finalPayload.price);
    }

    const request$ = this.isEdit()
      ? this.deliveryMethodService.edit(this.methodId()!, finalPayload)
      : this.deliveryMethodService.add(finalPayload);

    request$.subscribe({
      next: () => {
        this.loading.set(false);
        Swal.fire({
          title: 'Success',
          text: this.isEdit() ? 'Method updated' : 'New delivery method created',
          icon: 'success',
          confirmButtonColor: '#000',
        });
        this.router.navigate(['/admin/delivery-methods']);
      },
      error: (err: any) => {
        this.loading.set(false);
        Swal.fire({
          title: 'Error',
          text: err.error?.message || 'Operation failed',
          icon: 'error',
          confirmButtonColor: '#000',
        });
      },
    });
  }

  onCancel() {
    this.router.navigate(['/admin/delivery-methods']);
  }
}
