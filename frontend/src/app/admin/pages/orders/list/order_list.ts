import { Component, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DeliveryType, Order, OrderStatus } from '../model/order.model';
import { TableListComponent } from '@admin/components/table-list/table-list';
import {
  TableActionEvent,
  TableColumn,
} from '@admin/components/table-list/model/table-list.interface';
import { OrderService } from '../service/order.service';
import { ActionHelper } from '@core/utils/action.helper';
import { PaginatedResponse } from '@models/pagination-model';
import { Observable } from 'rxjs';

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

  @ViewChild(TableListComponent) private table?: TableListComponent<Order>;

  fetchData: (params: { page: number; limit: number }) => Observable<PaginatedResponse<Order>> = (
    params,
  ) => this.ordersService.paginate(params);

  tableColumns: TableColumn<Order>[] = [
    {
      key: 'sort',
      label: 'STT',
      type: 'sort',
      align: 'center',
      sortKey: 'sort',
    },
    {
      key: 'order_code',
      label: 'Order ID',
      type: 'badge',
      align: 'left',
    },
    {
      key: 'total_amount',
      label: 'Total Amount',
      type: 'text',
      align: 'left',
      value: (row: Order) =>
        new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
        }).format(row.total_amount),
    },
    {
      key: 'delivery_type',
      label: 'Shipping Method',
      type: 'badge',
      align: 'center',
      value: (row: Order) => {
        const DeliveryLabels: Record<DeliveryType, string> = {
          [DeliveryType.STANDARD]: 'Standard',
          [DeliveryType.EXPRESS]: 'Express',
        };
        return DeliveryLabels[row.delivery_type] || 'Unknown';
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
      label: 'Date Created',
      type: 'text',
      align: 'center',
      value: (row: Order) =>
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
    },
  ];

  handleTableAction(event: TableActionEvent<Order>) {
    const item = event.item;

    switch (event.action) {
      case 'sort': {
        const id = item!.id;
        const sort = Number(event.value);

        if (!Number.isInteger(sort) || sort < 1) return;

        this.ordersService.sort(id, sort).subscribe(() => {
          this.table?.refresh();
        });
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
            () => this.ordersService.remove(item.id),
          ).subscribe({
            next: () => this.table?.refresh(),
          });
        }
        break;
    }
  }
}
