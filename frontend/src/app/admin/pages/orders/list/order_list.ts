import { Component, inject, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Order, OrderStatus } from '../model/order.model';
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
  ]);

  @ViewChild(TableListComponent) private table?: TableListComponent<Order>;

  fetchData = (params: any): Observable<PaginatedResponse<Order>> =>
    this.ordersService.paginate(params).pipe(
      tap((res) => {
        if (res.data) {
          const staffMap = new Map<string, { label: string; value: any }>();
          const userMap = new Map<string, { label: string; value: any }>();
          const deliveryTypeMap = new Map<string, { label: string; value: any }>();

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

            const delivery = this.getLatestDelivery(order);

            if (delivery) {
              const map: Record<string, string> = {
                '1': 'Standard',
                '2': 'Express',
              };

              const typeLabel = map[delivery.type?.toString()];
              if (typeLabel) {
                deliveryTypeMap.set(delivery.type.toString(), {
                  label: typeLabel,
                  value: delivery.type.toString(),
                });
              }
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
                      (newOpt) => !f.options.some((e) => e.value === newOpt.value),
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
                      (newOpt) => !f.options.some((e) => e.value === newOpt.value),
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

  private getLatestDelivery(order: Order) {
    if (!order.deliveries || order.deliveries.length === 0) return null;

    return order.deliveries.reduce((latest, current) => {
      return new Date(current.createdAt) > new Date(latest.createdAt) ? current : latest;
    });
  }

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
      label: 'Shipper',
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
      key: 'status',
      label: 'Order Status',
      type: 'status',
      align: 'center',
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
