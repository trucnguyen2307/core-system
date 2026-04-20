import { Component, inject, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DeliveryStatus } from '../model/delivery.model';
import { TableListComponent } from '@admin/components/table-list/table-list';
import {
  TableActionEvent,
  TableColumn,
  TableFilterOption,
} from '@admin/components/table-list/model/table-list.interface';
import { ActionHelper } from '@core/utils/action.helper';
import { PaginatedResponse } from '@models/pagination-model';
import { Observable, tap } from 'rxjs';
import Swal from 'sweetalert2';
import { DeliveryService } from '../service/delivery.service';
import { Delivery } from '../model/delivery.model';

@Component({
  selector: 'app-delivery-list',
  standalone: true,
  imports: [CommonModule, TableListComponent],
  templateUrl: './delivery_list.html',
})
export class DeliveryList {
  private deliveryService = inject(DeliveryService);
  private router = inject(Router);

  @ViewChild(TableListComponent) private table?: TableListComponent<Delivery>;

  readonly orderFilters = signal<TableFilterOption[]>([
    {
      key: 'status',
      label: 'Status',
      options: Object.values(DeliveryStatus).map((val) => ({ label: val, value: val })),
    },
  ]);

  listDelivery: (params: any) => Observable<PaginatedResponse<Delivery>> = (params) => {
    return this.deliveryService.paginate(params);
  };

  tableColumns: TableColumn<Delivery>[] = [
    {
      key: 'id',
      label: '#',
      type: 'text',
      align: 'center',
    },
    {
      key: 'order_code',
      label: 'Order Code',
      type: 'badge',
      align: 'center',
      value: (row: Delivery) => row.order?.order_code || '-',
    },
    {
      key: 'customer',
      label: 'Customer',
      type: 'text',
      align: 'left',
      value: (row: Delivery) =>
        `${row.order?.user?.fullName || 'Guest'}${row.order?.user?.phone ? ' (' + row.order.user.phone + ')' : ''}`,
    },
    {
      key: 'shipping_address',
      label: 'Address',
      type: 'text',
      align: 'left',
      value: (row: Delivery) => row.shipping_address || row.order?.shipping_address || '-',
    },
    {
      key: 'delivery_price',
      label: 'Shipping Fee',
      type: 'text',
      align: 'center',
      value: (row: Delivery) =>
        new Intl.NumberFormat('vi-VN', {
          style: 'currency',
          currency: 'VND',
        }).format(Number(row.order?.delivery_price || 0)),
    },
    {
      key: 'total_amount',
      label: 'Amount',
      type: 'text',
      align: 'right',
      value: (row: Delivery) =>
        new Intl.NumberFormat('vi-VN', {
          style: 'currency',
          currency: 'VND',
        }).format(Number(row.order?.total_amount || 0)),
    },
    {
      key: 'status',
      label: 'Status',
      type: 'status',
      align: 'center',
      value: (row: Delivery) => row.status,
      statusConfig: [
        {
          value: DeliveryStatus.PENDING,
          label: 'Pending',
          class: 'text-yellow-500',
        },
        {
          value: DeliveryStatus.ASSIGNED,
          label: 'Assigned',
          class: 'text-blue-500',
        },
        {
          value: DeliveryStatus.PICKED,
          label: 'Picked',
          class: 'text-indigo-500',
        },
        {
          value: DeliveryStatus.SHIPPING,
          label: 'Shipping',
          class: 'text-purple-500',
        },
        {
          value: DeliveryStatus.DELIVERED,
          label: 'Delivered',
          class: 'text-green-500',
        },
        {
          value: DeliveryStatus.FAILED,
          label: 'Failed',
          class: 'text-red-500',
        },
        {
          value: DeliveryStatus.CANCELLED,
          label: 'Cancelled',
          class: 'text-gray-500',
        },
      ],
    },
    {
      key: 'timeline',
      label: 'Timeline',
      type: 'timeline',
      align: 'left',

      timelineConfig: [
        {
          key: 'assignedAt',
          label: 'Assigned',
          color: 'bg-sky-500',
        },
        {
          key: 'pickedAt',
          label: 'Picked',
          color: 'bg-amber-500',
        },
        {
          key: 'shippedAt',
          label: 'Shipped',
          color: 'bg-violet-500',
        },
        {
          key: 'deliveredAt',
          label: 'Delivered',
          color: 'bg-emerald-500',
        },
      ],
    },
    {
      key: 'actions',
      label: 'Actions',
      type: 'action',
      align: 'center',
      actionConfig: {
        accept: {
          disabled: (row: Delivery) => row.status !== DeliveryStatus.PENDING,
        },
        cancel: {
          disabled: (row: Delivery) =>
            row.status === DeliveryStatus.CANCELLED || row.status === DeliveryStatus.DELIVERED,
        },
      },
    },
  ];

  handleTableAction(event: TableActionEvent<Delivery>) {
    const item = event.item;
    if (!item) return;

    switch (event.action) {
      case 'sort':
        const sort = Number(event.value);
        if (Number.isInteger(sort) && sort >= 1) {
          this.deliveryService.sort(item.id, sort).subscribe(() => this.table?.refresh());
        }
        break;

      case 'edit':
        this.router.navigate(['/admin/deliveries/edit', item.id]);
        break;

      case 'accept':
        ActionHelper.confirm(
          {
            title: 'Accept Order?',
            text: `Confirming shipment for order ${item.order?.order_code}`,
            confirmButtonText: 'Accept',
            confirmButtonColor: '#10b981',
          },
          () => this.deliveryService.updateStatus(Number(item.id), DeliveryStatus.ASSIGNED),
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
            title: 'Reject Task?',
            text: `Are you sure you want to reject delivery for order ${item.order?.order_code}? This will return the order to the pool for other shippers.`,
          },
          () => this.deliveryService.updateStatus(Number(item.id), DeliveryStatus.REJECTED),
        ).subscribe({
          next: () => {
            this.table?.refresh();
            Swal.fire('Rejected', 'The task has been returned to the pool', 'info');
          },
          error: (err) => {
            Swal.fire('Error', err.error?.message || 'Action failed', 'error');
          },
        });
        break;
    }
  }
}
