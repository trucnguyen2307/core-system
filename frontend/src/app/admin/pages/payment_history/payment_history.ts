import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { map, Observable } from 'rxjs';
import { PaymentHistoryService } from './service/payment.service';
import { PaymentHistory, PaymentMethod, PaymentStatus } from './model/payment_history.moddel';
import { TableListComponent } from '@admin/components/table-list/table-list';
import {
  TableActionEvent,
  TableColumn,
  TableFilterOption,
} from '@admin/components/table-list/model/table-list.interface';
import { Router } from '@angular/router';

@Component({
  selector: 'app-payment-history',
  templateUrl: './payment_history.html',
  standalone: true,
  imports: [CommonModule, TableListComponent],
})
export class PaymentHistoryComponent {
  private service = inject(PaymentHistoryService);
  private router = inject(Router);

  statusOptions = Object.values(PaymentStatus);

  paymentFilters = signal<TableFilterOption[]>([
    {
      key: 'payment_method',
      label: 'Phương thức',
      options: Object.values(PaymentMethod).map((m) => ({
        label: m,
        value: m,
      })),
    },
  ]);

  tableColumns: TableColumn<PaymentHistory>[] = [
    {
      key: 'id',
      label: '#ID',
      type: 'text',
      value: (row) => `#${row.id}`,
    },
    {
      key: 'order_id',
      label: 'Mã đơn hàng',
      type: 'text',
    },
    {
      key: 'payment_method',
      label: 'Phương thức',
      type: 'custom',
      value: (row) => `${this.getMethodIcon(row.payment_method)} ${row.payment_method}`,
    },
    {
      key: 'status',
      label: 'Trạng thái',
      type: 'badge',
      value: (row) => this.getStatusLabel(row.status),
    },
    {
      key: 'amount',
      label: 'Số tiền',
      type: 'text',
      value: (row) => `${Number(row.amount).toLocaleString('vi-VN')} ₫`,
    },
    {
      key: 'transaction_code',
      label: 'Mã giao dịch',
      type: 'text',
      value: (row) => row.transaction_code || '—',
    },
    {
      key: 'createdAt',
      label: 'Ngày tạo',
      type: 'text',
      value: (row) => new Date(row.createdAt).toLocaleString('vi-VN'),
    },
    {
      key: 'actions',
      label: 'Actions',
      type: 'action',
    },
  ];

  fetchData = (params: any) => {
    return this.service.getPaymentPaginated(params).pipe(
      map((res: any) => {
        if (Array.isArray(res)) {
          return {
            data: res,
            meta: {
              total: res.length,
              page: params.page || 1,
              limit: params.limit || 10,
            },
          };
        }

        return {
          data: res?.data ?? [],
          meta: res?.meta ?? {
            total: 0,
            page: params.page || 1,
            limit: params.limit || 10,
          },
        };
      }),
    );
  };

  handleTableAction(event: TableActionEvent<PaymentHistory>) {
    const item = event.item;

    switch (event.action) {
      case 'edit':
        if (item?.id) {
          this.router.navigate(['/admin/payment-history/edit', item.id]);
        }
        break;
    }
  }

  getStatusClass(status?: PaymentStatus): string {
    switch (status) {
      case PaymentStatus.SUCCESS:
        return 'bg-green-100 text-green-700';
      case PaymentStatus.PENDING:
        return 'bg-yellow-100 text-yellow-700';
      case PaymentStatus.FAILED:
        return 'bg-red-100 text-red-700';
      case PaymentStatus.REFUNDED:
        return 'bg-purple-100 text-purple-700';
      default:
        return 'bg-gray-100 text-gray-500';
    }
  }

  getStatusLabel(status?: PaymentStatus): string {
    switch (status) {
      case PaymentStatus.SUCCESS:
        return 'Thành công';
      case PaymentStatus.PENDING:
        return 'Chờ xử lý';
      case PaymentStatus.FAILED:
        return 'Thất bại';
      case PaymentStatus.REFUNDED:
        return 'Đã hoàn tiền';
      default:
        return 'Không rõ';
    }
  }

  getMethodIcon(method: PaymentMethod): string {
    switch (method) {
      case PaymentMethod.MOMO:
        return '💜';
      case PaymentMethod.CASH:
        return '💵';
      case PaymentMethod.SEPAY:
        return '💳';
      default:
        return '💰';
    }
  }
}
