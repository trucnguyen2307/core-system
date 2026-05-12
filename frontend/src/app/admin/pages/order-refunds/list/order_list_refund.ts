import { Component, inject, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TableListComponent } from '@admin/components/table-list/table-list';
import {
  TableActionEvent,
  TableColumn,
  TableFilterOption,
} from '@admin/components/table-list/model/table-list.interface';
import { ActionHelper } from '@core/utils/action.helper';
import { PaginatedResponse } from '@models/pagination-model';
import { Observable } from 'rxjs';
import { OrderRefund, OrderRefundStatus } from '../model/order-refund.model';
import { OrderRefundService } from '../service/order-refund.service';

@Component({
  selector: 'app-order-refund-list',
  standalone: true,
  imports: [CommonModule, TableListComponent],
  templateUrl: './order_list_refund.html',
})
export class OrderRefundList {
  private refundService = inject(OrderRefundService);
  private router = inject(Router);

  readonly statusOptions = Object.values(OrderRefundStatus);

  readonly refundFilters = signal<TableFilterOption[]>([
    {
      key: 'status',
      label: 'Status',
      options: this.statusOptions.map((status) => ({ label: status, value: status })),
    },
  ]);

  @ViewChild(TableListComponent) private table?: TableListComponent<OrderRefund>;

  private readonly usd = (val: number | string) =>
    `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(Number(val ?? 0))} $`;

  fetchData = (params: any): Observable<PaginatedResponse<OrderRefund>> =>
    this.refundService.paginate(params);

  tableColumns: TableColumn<OrderRefund>[] = [
    {
      key: 'sort',
      label: '#',
      type: 'sort',
      align: 'center',
    },
    {
      key: 'order_item_id',
      label: 'Item ID',
      type: 'badge',
      align: 'center',
    },
    {
      key: 'reason',
      label: 'Reason',
      type: 'text',
      align: 'left',
    },
    {
      key: 'refund_amount',
      label: 'Refund Amount',
      type: 'text',
      align: 'center',
      value: (row: OrderRefund) => this.usd(row.refund_amount),
    },
    {
      key: 'status',
      label: 'Order Status',
      type: 'status',
      align: 'center',
      value: (row: OrderRefund) => row.status,

      statusConfig: [
        {
          value: OrderRefundStatus.PENDING,
          label: 'Pending',
          class: 'text-amber-600 bg-amber-50',
        },
        {
          value: OrderRefundStatus.PROCESSING,
          label: 'Processing',
          class: 'text-blue-600 bg-blue-50',
        },
        {
          value: OrderRefundStatus.APPROVED,
          label: 'Approved',
          class: 'text-indigo-600 bg-indigo-50',
        },
        {
          value: OrderRefundStatus.COMPLETED,
          label: 'Completed',
          class: 'text-emerald-600 bg-emerald-50',
        },
        {
          value: OrderRefundStatus.REJECTED,
          label: 'Rejected',
          class: 'text-rose-600 bg-rose-50',
        },
      ],
    },
    {
      key: 'evidence_image',
      label: 'Evidence Image',
      type: 'image',
      align: 'center',
    },
    {
      key: 'createdAt',
      label: 'Date Requested',
      type: 'text',
      align: 'center',
      value: (row: OrderRefund) =>
        new Date(row.createdAt).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        }),
    },
    {
      key: 'actions',
      label: 'Actions',
      type: 'action',
      align: 'center',
    },
  ];

  handleTableAction(event: TableActionEvent<OrderRefund>) {
    const item = event.item;

    switch (event.action) {
      case 'edit':
        if (item?.id) {
          this.router.navigate(['/admin/orders-refund/edit', item.id]);
        }
        break;
      case 'delete':
        if (item?.id) {
          ActionHelper.confirm(
            {
              title: 'Delete Refund Request?',
              text: `Are you sure you want to delete this refund request? This action cannot be undone.`,
              confirmButtonText: 'Delete',
              confirmButtonColor: '#ef4444',
            },
            () => this.refundService.remove(item!.id),
          ).subscribe({
            next: () => this.table?.refresh(),
          });
        }
        break;
    }
  }
}
