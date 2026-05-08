import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TableListComponent } from '@admin/components/table-list/table-list';
import {
  TableActionEvent,
  TableColumn,
  TableFilterOption,
} from '@admin/components/table-list/model/table-list.interface';
import { PaginatedResponse } from '@models/pagination-model';
import { Observable, tap } from 'rxjs';
import { PaymentRefund, RefundStatus } from '../model/payment-refund.model';
import { PaymentRefundService } from '../service/payment-refund.service';

@Component({
  selector: 'app-payment-refund-list',
  standalone: true,
  imports: [TableListComponent],
  templateUrl: './payment_refund_list.html',
})
export class PaymentRefundList {
  private service = inject(PaymentRefundService);
  private router = inject(Router);

  readonly refundFilters = signal<TableFilterOption[]>([
    {
      key: 'status',
      label: 'Status',
      options: Object.values(RefundStatus).map((v) => ({ label: v, value: v })),
    },
  ]);
  fetchData = (params: any): Observable<PaginatedResponse<PaymentRefund>> =>
    this.service.paginate(params).pipe(
      tap((res) => {
        console.log('PaymentRefund data:', res);
      }),
    );

  readonly vnd = (val: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(val));

  readonly statusConfig = [
    { value: RefundStatus.PENDING, label: 'Pending', class: 'text-amber-600' },
    { value: RefundStatus.PROCESSING, label: 'Processing', class: 'text-blue-600' },
    { value: RefundStatus.COMPLETED, label: 'Completed', class: 'text-emerald-600' },
    { value: RefundStatus.FAILED, label: 'Failed', class: 'text-rose-600' },
  ];

  tableColumns: TableColumn<PaymentRefund>[] = [
    {
      key: 'order_code',
      label: 'Order Code',
      type: 'badge',
      align: 'center',
      value: (row) => row.orderRefund?.orderItem?.order?.order_code || '-',
    },
    {
      key: 'payment_method',
      label: 'Payment Method',
      type: 'text',
      align: 'center',
      value: (row) => row.payment?.payment_method?.name || '-',
    },
    {
      key: 'original_amount',
      label: 'Original Amount',
      type: 'text',
      align: 'right',
      value: (row) => this.vnd(row.payment?.amount ?? 0),
    },
    {
      key: 'amount',
      label: 'Refund Amount',
      type: 'text',
      align: 'right',
      value: (row) => this.vnd(row.amount),
    },
    {
      key: 'status',
      label: 'Status',
      type: 'status',
      align: 'center',
      value: (row) => row.status,
      statusConfig: this.statusConfig,
    },
    {
      key: 'staff',
      label: 'Processed By',
      type: 'text',
      align: 'center',
      value: (row) => row.staff?.name || '-',
    },
    {
      key: 'transaction_code',
      label: 'Transaction Code',
      type: 'text',
      align: 'center',
      value: (row) => row.transaction_code || '-',
    },
    {
      key: 'createdAt',
      label: 'Created',
      type: 'text',
      align: 'center',
      value: (row) =>
        new Date(row.createdAt).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: '2-digit',
        }),
    },
    {
      key: 'actions',
      label: 'Actions',
      type: 'action',
      align: 'center',
      actionGuard: (row) =>
        row.status === RefundStatus.COMPLETED || row.status === RefundStatus.FAILED,
    },
  ];

  handleTableAction(event: TableActionEvent<PaymentRefund>) {
    const item = event.item;
    if (!item) return;

    if (event.action === 'edit') {
      this.router.navigate(['/admin/payment-refunds/edit', item.id]);
    }
  }
}
