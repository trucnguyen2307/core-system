import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { GenericFormComponent } from '@admin/components/generic-form/generic-form';
import { GenericFormField } from '@admin/components/generic-form/model/generic-form.interface';
import { OrderRefundService } from '../service/order-refund.service';
import { OrderRefund, OrderRefundStatus } from '../model/order-refund.model';
import { toast } from 'ngx-sonner';
import { NgIconsModule } from '@ng-icons/core';

@Component({
  selector: 'app-order-refund-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, GenericFormComponent, NgIconsModule],
  templateUrl: './order_refund_detail.html',
})
export class OrderRefundDetail {
  private fb = inject(FormBuilder);
  private refundService = inject(OrderRefundService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  loading = signal(false);
  updating = signal(false);
  refundId = signal<string | null>(null);
  refund = signal<OrderRefund | null>(null);
  selectedStatus = signal<OrderRefundStatus>(OrderRefundStatus.PENDING);

  readonly statusOptions = Object.values(OrderRefundStatus);

  readonly statusClasses: Record<string, string> = {
    PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
    PROCESSING: 'bg-blue-50 text-blue-700 border-blue-200',
    APPROVED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  readonly fields = computed<GenericFormField<any>[]>(() => [
    { key: 'id', label: 'Refund ID', type: 'text', disabled: true },
    { key: 'order_id', label: 'Order ID', type: 'text', disabled: true },
    { key: 'order_item_id', label: 'Order Item ID', type: 'text', disabled: true },
    { key: 'quantity', label: 'Quantity', type: 'number', disabled: true },
    { key: 'type', label: 'Refund Type', type: 'text', disabled: true },
    { key: 'refund_amount', label: 'Refund Amount (USD)', type: 'number', disabled: true },
    { key: 'reason', label: 'Reason', type: 'textarea', disabled: true },
    { key: 'status', label: 'Current Status', type: 'text', disabled: true },
    { key: 'staff_code', label: 'Processed By', type: 'text', disabled: true },
    { key: 'staff_note', label: 'Staff Note', type: 'textarea' },
    { key: 'evidence_image', label: 'Evidence Image', type: 'image' },
  ]);

  form: FormGroup = this.fb.group({
    id: [{ value: '', disabled: true }],
    order_id: [{ value: '', disabled: true }],
    order_item_id: [{ value: '', disabled: true }],
    quantity: [{ value: '', disabled: true }],
    type: [{ value: '', disabled: true }],
    refund_amount: [{ value: '', disabled: true }],
    reason: [{ value: '', disabled: true }],
    status: [{ value: '', disabled: true }],
    staff_code: [{ value: '', disabled: true }],
    staff_note: [{ value: '' }, Validators.required],
    evidence_image: [{ value: '', disabled: true }],
  });

  constructor() {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.refundId.set(id);
      this.loadRefund(id);
    }
  }

  private loadRefund(id: string) {
    this.loading.set(true);
    this.refundService.getById(id).subscribe({
      next: (refund) => {
        this.refund.set(refund);
        this.selectedStatus.set(refund.status);
        this.form.patchValue({
          ...refund,
          id: String(refund.id),
          staff_code: refund.staff_code || '-',
          staff_note: refund.staff_note || '',
        });
        this.loading.set(false);
      },
      error: () => {
        toast.error('Failed to load refund details');
        this.loading.set(false);
        this.router.navigate(['/admin/orders-refund']);
      },
    });
  }

  updateStatus(status: any) {
    const id = this.refundId();
    if (!id) return;

    const staffNoteControl = this.form.get('staff_note');
    if (!staffNoteControl?.value?.trim()) {
      staffNoteControl?.markAsTouched();
      toast.error('Please enter a staff note before updating status');
      return;
    }

    this.updating.set(true);
    this.refundService.updateStatus(id, status, staffNoteControl.value).subscribe({
      next: () => {
        this.updating.set(false);
        this.selectedStatus.set(status);
        this.form.patchValue({ status });
        this.refund.update((r) => (r ? { ...r, status } : r));
        toast.success('Refund status updated successfully');
      },
      error: (err) => {
        this.updating.set(false);
        toast.error(err?.error?.message || 'Failed to update status');
      },
    });
  }

  getStatusClass(status: string | undefined): string {
    return this.statusClasses[status ?? ''] || 'bg-gray-50 text-gray-700 border-gray-200';
  }
}
