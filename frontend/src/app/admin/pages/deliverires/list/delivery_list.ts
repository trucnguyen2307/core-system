import { Component, inject, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Order, OrderStatus } from '@admin/pages/orders/model/order.model';
import { TableListComponent } from '@admin/components/table-list/table-list';
import {
  TableActionEvent,
  TableColumn,
  TableFilterOption,
} from '@admin/components/table-list/model/table-list.interface';
import { OrderService } from '@admin/pages/orders/service/order.service';
import { ActionHelper } from '@core/utils/action.helper';
import { PaginatedResponse } from '@models/pagination-model';
import { Observable, tap } from 'rxjs';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-delivery-list',
  standalone: true,
  imports: [CommonModule, TableListComponent],
  templateUrl: './delivery_list.html',
})
export class DeliveryList {
  private orderService = inject(OrderService);
  private router = inject(Router);

  @ViewChild(TableListComponent) private table?: TableListComponent<Order>;

  readonly orderFilters = signal<TableFilterOption[]>([
    {
      key: 'status',
      label: 'Status',
      options: Object.values(OrderStatus).map((val) => ({ label: val, value: val })),
    },
  ]);

  fetchData = (params: any): Observable<PaginatedResponse<Order>> =>
    this.orderService.paginate(params);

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
      value: (row: Order) => row.user?.fullName || 'Guest',
    },
    {
      key: 'shipping_address',
      label: 'Address',
      type: 'text',
      align: 'left',
    },
    {
      key: 'total_amount',
      label: 'Amount',
      type: 'text',
      align: 'right',
      value: (row: Order) =>
        new Intl.NumberFormat('vi-VN', {
          style: 'currency',
          currency: 'VND',
        }).format(row.total_amount),
    },
    {
      key: 'status',
      label: 'Status',
      type: 'status',
      align: 'center',
    },
    {
      key: 'actions',
      label: 'Actions',
      type: 'action',
      align: 'center',
      value: (row: Order) => [
        { name: 'detail', icon: 'heroEye', class: 'text-blue-500', title: 'View Detail' },
        {
          name: 'accept',
          icon: 'heroCheckCircle',
          class: 'text-green-500',
          title: 'Accept Delivery',
          visible: row.status === OrderStatus.PENDING,
        },
        {
          name: 'cancel',
          icon: 'heroXCircle',
          class: 'text-red-500',
          title: 'Cancel Order',
          visible: row.status !== OrderStatus.CANCELLED && row.status !== OrderStatus.COMPLETE,
        },
      ],
    },
  ];

  handleTableAction(event: TableActionEvent<Order>) {
    const item = event.item;
    if (!item) return;

    switch (event.action) {
      case 'sort':
        const sort = Number(event.value);
        if (Number.isInteger(sort) && sort >= 1) {
          this.orderService.sort(item.id, sort).subscribe(() => this.table?.refresh());
        }
        break;

      case 'edit':
        this.router.navigate(['/admin/orders/edit', item.id]);
        break;

      case 'accept':
        ActionHelper.confirm(
          {
            title: 'Accept Order?',
            text: `Confirming shipment for order ${item.order_code}`,
            confirmButtonText: 'Accept',
            confirmButtonColor: '#10b981',
          },
          () => this.orderService.edit(item.id, { status: OrderStatus.PROCESSING }),
        ).subscribe({
          next: () => {
            this.table?.refresh();
            Swal.fire('Accepted', 'Order status updated to Processing', 'success');
          },
        });
        break;

      case 'cancel':
        ActionHelper.confirm(
          {
            title: 'Cancel Order?',
            text: `Are you sure you want to cancel order ${item.order_code}?`,
            confirmButtonText: 'Yes, Cancel',
            confirmButtonColor: '#ef4444',
          },
          () => this.orderService.edit(item.id, { status: OrderStatus.CANCELLED }),
        ).subscribe({
          next: () => {
            this.table?.refresh();
            Swal.fire('Cancelled', 'Order has been cancelled', 'info');
          },
        });
        break;
    }
  }
}
