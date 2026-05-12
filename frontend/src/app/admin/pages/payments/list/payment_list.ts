import { Component, inject, signal, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { PaymentService } from '../service/payment.service';

import { TableListComponent } from '@admin/components/table-list/table-list';
import {
  TableActionEvent,
  TableColumn,
  TableFilterOption,
} from '@admin/components/table-list/model/table-list.interface';
import { PaginatedResponse } from '@models/pagination-model';
import { Payment, PaymentStatus } from '../model/payment.model';

@Component({
  selector: 'app-payment-history',
  templateUrl: './payment_list.html',
  standalone: true,
  imports: [TableListComponent],
})
export class PaymentComponent {
  private service = inject(PaymentService);
  private router = inject(Router);

  @ViewChild(TableListComponent) private table?: TableListComponent<Payment>;

  private readonly usd = (val: number | string) =>
    `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(Number(val ?? 0))} $`;

  readonly statusOptions = Object.values(PaymentStatus);

  readonly filters = signal<TableFilterOption[]>([
    {
      key: 'payment_method_id',
      label: 'Payment Method',
      options: [],
    },
    {
      key: 'order_id',
      label: 'Order Code',
      options: [],
    },
  ]);

  readonly columns: TableColumn<Payment>[] = [
    {
      key: 'order_id',
      label: 'Order Code',
      type: 'text',
      value: (row) => row.order?.order_code,
    },
    {
      key: 'payment_method',
      label: 'Payment Method',
      type: 'status',
      align: 'center',
      value: (row) => row.payment_method?.code,
      statusConfig: [
        { value: 'CASH', label: 'Cash', class: 'text-green-600' },
        { value: 'PAYPAL', label: 'PayPal', class: 'text-blue-600' },
      ],
    },
    {
      key: 'status',
      label: 'Status',
      type: 'status',
      align: 'center',
      value: (row) => row.status,
      statusConfig: [
        { value: 'SUCCESS', label: 'Success', class: 'text-green-600' },
        { value: 'PENDING', label: 'Pending', class: 'text-yellow-500' },
        { value: 'FAILED', label: 'Failed', class: 'text-red-500' },
        { value: 'REFUNDED', label: 'Refunded', class: 'text-purple-600' },
      ],
    },
    {
      key: 'amount',
      label: 'Amount',
      type: 'text',
      align: 'center',
      value: (row) => this.usd(row.amount),
    },
    {
      key: 'transaction_code',
      label: 'Transaction Code',
      type: 'text',
      align: 'center',
      value: (row) => row.transaction_code || '—',
    },
    {
      key: 'createdAt',
      label: 'Payment Date',
      type: 'text',
      align: 'center',
      value: (row) => new Date(row.createdAt).toLocaleDateString('vi-VN'),
    },
    {
      key: 'actions',
      label: 'Details',
      type: 'action',
      align: 'center',
    },
  ];

  fetchPayments = (params: any): Observable<PaginatedResponse<Payment>> =>
    this.service.paginate(params).pipe(
      tap((res) => {
        if (!res.data) return;

        const methodMap = new Map<number, { label: string; value: any }>();
        const orderMap = new Map<string, { label: string; value: any }>();

        res.data.forEach((payment) => {
          if (payment.payment_method) {
            methodMap.set(payment.payment_method.id, {
              label: payment.payment_method.code,
              value: payment.payment_method.id,
            });
          }

          if (payment.order) {
            orderMap.set(payment.order.id, {
              label: payment.order.order_code,
              value: payment.order.id,
            });
          }
        });

        const methodOptions = Array.from(methodMap.values());
        const orderOptions = Array.from(orderMap.values());

        this.filters.update((filters) =>
          filters.map((f) => {
            if (f.key === 'payment_method_id') {
              return {
                ...f,
                options: [
                  ...f.options,
                  ...methodOptions.filter(
                    (newOpt) => !f.options.some((e) => e.value === newOpt.value),
                  ),
                ],
              };
            }

            if (f.key === 'order_id') {
              return {
                ...f,
                options: [
                  ...f.options,
                  ...orderOptions.filter(
                    (newOpt) => !f.options.some((e) => e.value === newOpt.value),
                  ),
                ],
              };
            }

            return f;
          }),
        );
      }),
    );

  handleTableAction(event: TableActionEvent<Payment>) {
    if (event.action === 'edit' && event.item) {
      this.router.navigate(['/admin/payment-history', event.item.id]);
    }
  }
}
