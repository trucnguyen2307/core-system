import { Component, inject, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DeliveryType, Order, OrderStatus } from '../model/order.model';
import { TableListComponent } from '@admin/components/table-list/table-list';
import {
  TableActionEvent,
  TableColumn,
  TableFilterOption,
} from '@admin/components/table-list/model/table-list.interface';
import { OrderService } from '../service/order.service';
import { ActionHelper } from '@core/utils/action.helper';
import { PaginatedResponse } from '@models/pagination-model';
import { Observable, tap } from 'rxjs';

@Component({
  selector: 'app-orders-list',
  standalone: true,
  imports: [CommonModule, TableListComponent],
  templateUrl: './order_list.html',
})
export class OrderList {
  private ordersService = inject(OrderService);
  private router = inject(Router);

  readonly statusOptions = Object.values(OrderStatus);
  readonly orderFilters = signal<TableFilterOption[]>([
    {
      key: 'user_id',
      label: 'Customer',
      options: [],
    },
    {
      key: 'staff_id',
      label: 'Staff',
      options: [],
    },
    {
      key: 'delivery_type',
      label: 'Delivery',
      options: [
        { label: 'Standard', value: '1' },
        { label: 'Express', value: '2' },
      ],
    },
  ]);

  @ViewChild(TableListComponent) private table?: TableListComponent<Order>;

  fetchData = (params: any): Observable<PaginatedResponse<Order>> =>
    this.ordersService.paginate(params).pipe(
      tap((res) => {
        if (res.data) {
          const staffMap = new Map<string, { label: string; value: any }>();
          const userMap = new Map<string, { label: string; value: any }>();

          res.data.forEach((order) => {
            if (order.staff) {
              staffMap.set(order.staff.id, {
                label: order.staff.name,
                value: order.staff.id,
              });
            }

            if (order.user) {
              userMap.set(order.user.id, {
                label: order.user.fullName,
                value: order.user.id,
              });
            }
          });

          const staffOptions = Array.from(staffMap.values());
          const userOptions = Array.from(userMap.values());

          this.orderFilters.update((filters) =>
            filters.map((f) => {
              if (f.key === 'staff_id') {
                return {
                  ...f,
                  options: [
                    ...f.options,
                    ...staffOptions.filter(
                      (newOpt) => !f.options.some((existing) => existing.value === newOpt.value),
                    ),
                  ],
                };
              }

              if (f.key === 'user_id') {
                return {
                  ...f,
                  options: [
                    ...f.options,
                    ...userOptions.filter(
                      (newOpt) => !f.options.some((existing) => existing.value === newOpt.value),
                    ),
                  ],
                };
              }
              return f;
            }),
          );
        }
      }),
    );

  tableColumns: TableColumn<Order>[] = [
    {
      key: 'sort',
      label: '#',
      type: 'sort',
      align: 'center',
      sortKey: 'sort',
    },
    {
      key: 'order_code',
      label: 'Order Code',
      type: 'badge',
      align: 'center',
    },
    {
      key: 'user',
      label: 'Customer',
      type: 'text',
      align: 'left',
      value: (row: Order) => row.user?.fullName || '',
    },
    {
      key: 'staff',
      label: 'Assigned Staff',
      type: 'text',
      align: 'center',
      value: (row: Order) => {
        if (row.staff) return row.staff.name;
        return row.staff_code ? `Ex-Staff (${row.staff_code})` : 'Unassigned';
      },
    },
    {
      key: 'total_amount',
      label: 'Total Amount',
      type: 'text',
      align: 'center',
      value: (row: Order) =>
        new Intl.NumberFormat('vi-VN', {
          style: 'currency',
          currency: 'VND',
        }).format(row.total_amount),
    },
    {
      key: 'delivery_type',
      label: 'Shipping Method',
      type: 'badge',
      align: 'center',
      value: (row: Order) => {
        const DeliveryLabels: Record<string, string> = {
          '1': 'Standard',
          '2': 'Express',
        };
        return DeliveryLabels[row.delivery_type.toString()] || 'N/A';
      },
    },
    {
      key: 'status',
      label: 'Status',
      type: 'status',
      align: 'center',
    },
    {
      key: 'createdAt',
      label: 'Date of Purchase',
      type: 'text',
      align: 'center',
      value: (row: Order) =>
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

  handleTableAction(event: TableActionEvent<Order>) {
    const item = event.item;

    switch (event.action) {
      case 'sort': {
        if (item) {
          const id = item.id;
          const sort = Number(event.value);
          if (!Number.isInteger(sort) || sort < 1) return;
          this.ordersService.sort(id, sort).subscribe(() => {
            this.table?.refresh();
          });
        }
        break;
      }
      case 'edit':
        if (item?.id) {
          this.router.navigate(['/admin/orders/edit', item.id]);
        }
        break;
      case 'delete':
        if (item?.id) {
          ActionHelper.confirm(
            {
              title: 'Delete Order?',
              text: `Are you sure you want to delete order "${item.order_code}"? This action cannot be undone.`,
              confirmButtonText: 'Delete',
              confirmButtonColor: '#ef4444',
            },
            () => this.ordersService.remove(item!.id),
          ).subscribe({
            next: () => this.table?.refresh(),
          });
        }
        break;
    }
  }
}
