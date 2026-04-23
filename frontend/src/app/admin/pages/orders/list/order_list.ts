import { Component, inject, signal, ViewChild, OnInit, OnDestroy } from '@angular/core';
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
import { Observable, Subject, tap, takeUntil } from 'rxjs';
import { SocketService } from '@core/socket/socket.service';
import { SocketEvents } from '@core/socket/socket.type';

@Component({
  selector: 'app-orders-list',
  standalone: true,
  imports: [CommonModule, TableListComponent],
  templateUrl: './order_list.html',
})
export class OrderList implements OnInit, OnDestroy {
  private ordersService = inject(OrderService);
  private socketService = inject(SocketService);
  private router = inject(Router);

  private destroy$ = new Subject<void>();

  @ViewChild(TableListComponent) private table?: TableListComponent<Order>;

  // REALTIME
  ngOnInit() {
    this.socketService
      .onEvent<any>(SocketEvents.ORDER_UPDATED)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.handleRealtimeUpdate(data);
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
    });
  }

  readonly statusOptions = Object.values(OrderStatus);
  readonly orderFilters = signal<TableFilterOption[]>([
    {
      key: 'user_id',
      label: 'Customer',
      options: [],
    },
  ]);

  fetchData = (params: any): Observable<PaginatedResponse<Order>> =>
    this.ordersService.paginate(params).pipe(
      tap((res) => {
        if (res.data) {
          const userMap = new Map<string, { label: string; value: any }>();

          res.data.forEach((order) => {
            if (order.user) {
              userMap.set(order.user.id, {
                label: order.user.fullName,
                value: order.user.id,
              });
            }
          });

          const userOptions = Array.from(userMap.values());

          this.orderFilters.update((filters) =>
            filters.map((f) => {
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
      key: 'delivery_price',
      label: 'Delivery Price',
      type: 'text',
      align: 'center',
      value: (row: Order) =>
        new Intl.NumberFormat('vi-VN', {
          style: 'currency',
          currency: 'VND',
        }).format(Number(row.delivery_price ?? 0)),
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
      value: (row: Order) => row.status,

      statusConfig: [
        { value: OrderStatus.PENDING, label: 'Pending', class: 'text-yellow-500' },
        { value: OrderStatus.PROCESSING, label: 'Processing', class: 'text-blue-500' },
        { value: OrderStatus.SHIPPED, label: 'Shipped', class: 'text-purple-500' },
        { value: OrderStatus.DELIVERED, label: 'Delivered', class: 'text-green-500' },
        { value: OrderStatus.CANCELLED, label: 'Cancelled', class: 'text-red-500' },
      ],
    },
    {
      key: 'actions',
      label: 'Actions',
      type: 'action',
      align: 'center',
      actionConfig: {
        accept: {
          disabled: (row: any) => row.status !== OrderStatus.PENDING,
        },
        cancel: {
          disabled: (row: any) => row.status === OrderStatus.CANCELLED,
        },
      },
    },
  ];

  handleTableAction(event: TableActionEvent<Order>) {
    const item = event.item;

    switch (event.action) {
      case 'sort':
        if (item) {
          const sort = Number(event.value);
          if (!Number.isInteger(sort) || sort < 1) return;
          this.ordersService.sort(item.id, sort).subscribe(() => {
            this.table?.refresh();
          });
        }
        break;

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
          ).subscribe(() => this.table?.refresh());
        }
        break;
      case 'accept':
        if (item?.id) {
          ActionHelper.confirm(
            {
              title: 'Accept Order?',
              text: `Are you sure you want to accept order "${item.order_code}"?`,
            },
            () => this.ordersService.confirmOrder(item.id),
          ).subscribe(() => this.table?.refresh());
        }
        break;
      case 'cancel':
        if (item?.id) {
          ActionHelper.confirm(
            {
              title: 'Cancel Order?',
              text: `Are you sure you want to cancel order "${item.order_code}"?`,
            },
            () => this.ordersService.cancelOrder(item.id),
          ).subscribe(() => this.table?.refresh());
        }
        break;
    }
  }
}
