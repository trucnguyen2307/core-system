import { Component, inject, signal, ViewChild, OnInit, OnDestroy } from '@angular/core';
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
import { Observable, Subject, takeUntil } from 'rxjs';
import Swal from 'sweetalert2';
import { DeliveryService } from '../service/delivery.service';
import { Delivery } from '../model/delivery.model';
import { SocketService } from '@core/socket/socket.service';
import { SocketEvents } from '@core/socket/socket.type';

@Component({
  selector: 'app-delivery-list',
  standalone: true,
  imports: [CommonModule, TableListComponent],
  templateUrl: './delivery_list.html',
})
export class DeliveryList implements OnInit, OnDestroy {
  private deliveryService = inject(DeliveryService);
  private socketService = inject(SocketService);
  private router = inject(Router);

  @ViewChild(TableListComponent) private table?: TableListComponent<Delivery>;

  private destroy$ = new Subject<void>();

  // REALTIME
  ngOnInit() {
    this.socketService
      .onEvent<any>(SocketEvents.DELIVERY_UPDATED)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.handleRealtimeUpdate(data);
      });
    this.socketService
      .onEvent<any>(SocketEvents.NEW_DELIVERY)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.handleNewDelivery(data);
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private handleRealtimeUpdate(data: any) {
    this.table?.updateRowRealtime({
      id: data.id,
      status: data.status,
      assignedAt: data.assignedAt,
      pickedAt: data.pickedAt,
      shippedAt: data.shippedAt,
      deliveredAt: data.deliveredAt,
      failedAt: data.failedAt,
    });
  }

  private handleNewDelivery(data: any) {
    console.log('NEW DELIVERY DATA', data);
    this.table?.updateRowRealtime({
      id: data.id,

      order: data.order,

      shipping_address: data.shipping_address,
      status: data.status,

      assignedAt: data.assignedAt,
      pickedAt: data.pickedAt,
      shippedAt: data.shippedAt,
      deliveredAt: data.deliveredAt,
      failedAt: data.failedAt,
    });
  }

  // FILTER
  readonly orderFilters = signal<TableFilterOption[]>([
    {
      key: 'status',
      label: 'Status',
      options: Object.values(DeliveryStatus).map((val) => ({
        label: val,
        value: val,
      })),
    },
  ]);

  //  API
  listDelivery: (params: any) => Observable<PaginatedResponse<Delivery>> = (params) => {
    return this.deliveryService.paginate(params);
  };

  //  TABLE COLUMNS (FULL)
  tableColumns: TableColumn<Delivery>[] = [
    { key: 'id', label: '#', type: 'text', align: 'center' },

    {
      key: 'order_code',
      label: 'Order Code',
      type: 'badge',
      align: 'center',
      value: (row) => row.order?.order_code || '-',
    },

    {
      key: 'customer',
      label: 'Customer',
      type: 'text',
      align: 'left',
      value: (row) =>
        `${row.order?.user?.fullName || ''}${
          row.order?.user?.phone ? ' (' + row.order.user.phone + ')' : ''
        }`,
    },

    {
      key: 'shipping_address',
      label: 'Address',
      type: 'text',
      align: 'left',
      value: (row) => row.shipping_address || row.order?.shipping_address || '-',
    },

    {
      key: 'delivery_price',
      label: 'Shipping Fee',
      type: 'text',
      align: 'center',
      value: (row) =>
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
      value: (row) =>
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
      value: (row) => row.status,
      statusConfig: [
        { value: DeliveryStatus.PENDING, label: 'Pending', class: 'text-yellow-500' },
        { value: DeliveryStatus.ASSIGNED, label: 'Assigned', class: 'text-blue-500' },
        { value: DeliveryStatus.PICKED, label: 'Picked', class: 'text-indigo-500' },
        { value: DeliveryStatus.SHIPPING, label: 'Shipping', class: 'text-purple-500' },
        { value: DeliveryStatus.DELIVERED, label: 'Delivered', class: 'text-green-500' },
        { value: DeliveryStatus.FAILED, label: 'Failed', class: 'text-pink-500' },
        { value: DeliveryStatus.CANCELLED, label: 'Cancelled', class: 'text-red-500' },
      ],
    },
    {
      key: 'timeline',
      label: 'Timeline',
      type: 'timeline',
      align: 'left',

      timelineConfig: [
        { key: 'assignedAt',  label: 'Assigned',  color: 'bg-sky-500' },
        { key: 'pickedAt',    label: 'Picked',    color: 'bg-amber-500' },
        { key: 'shippedAt',   label: 'Shipped',   color: 'bg-violet-500' },
        { key: 'deliveredAt', label: 'Delivered', color: 'bg-emerald-500', terminalMode: 'expand',   barColor: '#10b981' },
        { key: 'failedAt',    label: 'Failed',    color: 'bg-pink-500',    terminalMode: 'collapse', barColor: '#f43f5e' },
        { key: 'cancelledAt', label: 'Cancelled', color: 'bg-red-500',     terminalMode: 'collapse', barColor: '#ef4444' },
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
        ).subscribe(() => {
          this.table?.refresh();
          Swal.fire('Accepted', 'Order updated', 'success');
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
            Swal.fire('Rejected', 'Returned to pool', 'info');
          },
          error: (err) => {
            Swal.fire('Error', err.error?.message || 'Action failed', 'error');
          },
        });
        break;
    }
  }
}
