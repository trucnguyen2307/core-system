import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgIconsModule } from '@ng-icons/core';
import { GenericFormComponent } from '@admin/components/generic-form/generic-form';
import { GenericFormField } from '@admin/components/generic-form/model/generic-form.interface';
import { PaymentRefundService } from '../service/payment-refund.service';
import { PaymentRefund, RefundStatus } from '../model/payment-refund.model';
import { toast } from 'ngx-sonner';

@Component({
  selector: 'app-payment-refund-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, GenericFormComponent, NgIconsModule],
  templateUrl: './payment_refund_detail.html',
})
export class PaymentRefundDetail {
  private fb = inject(FormBuilder);
  private service = inject(PaymentRefundService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  loading = signal(false);
  updating = signal(false);
  refundId = signal<string | null>(null);
  refund = signal<PaymentRefund | null>(null);
  selectedStatus = signal<RefundStatus>(RefundStatus.PENDING);

  readonly statusOptions = Object.values(RefundStatus);

  readonly statusClasses: Record<string, string> = {
    PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
    PROCESSING: 'bg-blue-50 text-blue-700 border-blue-200',
    COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    FAILED: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  readonly fields = computed<GenericFormField<any>[]>(() => {
    const status = this.selectedStatus();
    return [
      { key: 'order_code', label: 'Order Code', type: 'text', readonly: true },
      { key: 'payment_method', label: 'Payment Method', type: 'text', readonly: true },
      {
        key: 'original_amount',
        label: 'Original Payment Amount (USD)',
        type: 'text',
        readonly: true,
      },
      {
        key: 'payment_transaction_code',
        label: 'Original Transaction Code',
        type: 'text',
        readonly: true,
      },
      { key: 'amount', label: 'Refund Amount (USD)', type: 'text', readonly: true },
      {
        key: 'transaction_code',
        label: 'Refund Transaction Code',
        type: 'text',
        required: status === RefundStatus.COMPLETED,
      },
      {
        key: 'failure_reason',
        label: 'Failure Reason',
        type: 'textarea',
        required: status === RefundStatus.FAILED,
      },
    ];
  });

  form: FormGroup = this.fb.group({
    order_code: [''],
    payment_method: [''],
    original_amount: [''],
    payment_transaction_code: [''],
    amount: [''],
    transaction_code: [''],
    failure_reason: [''],
  });

  readonly usd = (val: number) =>
    `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(Number(val ?? 0))} $`;

  constructor() {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.refundId.set(id);
      this.loadData(id);
    }
  }

  private loadData(id: string) {
    this.loading.set(true);
    this.service.getById(id).subscribe({
      next: (data) => {
        console.log(data);
        this.refund.set(data);
        this.selectedStatus.set(data.status);
        this.form.patchValue({
          order_code: data.orderRefund?.order?.order_code || '-',
          payment_method: data.payment?.payment_method?.name || '-',
          original_amount: this.usd(data.payment?.amount ?? 0),
          payment_transaction_code: data.payment?.transaction_code || '-',
          amount: this.usd(data.amount),
          transaction_code: data.transaction_code || '',
          failure_reason: data.failure_reason || '',
        });
        this.loading.set(false);
      },
      error: () => {
        toast.error('Failed to load payment refund');
        this.loading.set(false);
        this.router.navigate(['/admin/payment-refunds']);
      },
    });
  }

  updateStatus(status: RefundStatus) {
    const id = this.refundId();
    if (!id) return;

    const txCode = this.form.get('transaction_code')?.value?.trim();
    const failReason = this.form.get('failure_reason')?.value?.trim();

    if (status === RefundStatus.COMPLETED && !txCode) {
      this.form.get('transaction_code')?.markAsTouched();
      toast.error('Please enter the refund transaction code');
      return;
    }
    if (status === RefundStatus.FAILED && !failReason) {
      this.form.get('failure_reason')?.markAsTouched();
      toast.error('Please enter the failure reason');
      return;
    }

    this.updating.set(true);
    this.service
      .updateStatus(id, status, { transaction_code: txCode, failure_reason: failReason })
      .subscribe({
        next: () => {
          this.updating.set(false);
          this.selectedStatus.set(status);
          this.refund.update((r) => (r ? { ...r, status } : r));
          toast.success('Status updated successfully');
        },
        error: (err) => {
          this.updating.set(false);
          toast.error(err?.error?.message || 'Failed to update status');
        },
      });
  }

  getStatusClass(status: string | undefined): string {
    return this.statusClasses[status ?? ''] ?? 'bg-gray-50 text-gray-700 border-gray-200';
  }

  isTerminal(): boolean {
    const s = this.selectedStatus();
    return s === RefundStatus.COMPLETED || s === RefundStatus.FAILED;
  }
}
