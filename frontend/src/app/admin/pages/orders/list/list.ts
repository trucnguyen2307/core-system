import { Component, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
// Cập nhật lại đường dẫn import cho đúng với project của bạn nhé
import { DeliveryType, Order, OrderStatus } from '../model/order.model';
import { TableListComponent } from '@admin/components/table-list/table-list';
import {
  TableActionEvent,
  TableColumn,
} from '@admin/components/table-list/model/table-list.interface';
import { OrderService } from '../service/order.service';
import { ActionHelper } from '@core/utils/action.helper';

@Component({
  selector: 'app-orders-list',
  standalone: true,
  imports: [CommonModule, TableListComponent],
  templateUrl: './list.html',
})
export class OrderListComponent {
  private ordersService = inject(OrderService);
  private router = inject(Router);

  readonly statusOptions = Object.values(OrderStatus);

  @ViewChild(TableListComponent) private table?: TableListComponent<Order>;

  // 1. Nguồn dữ liệu: Truyền hàm gọi API vào
  fetchData = (params: any) => this.ordersService.paginate(params);

  // 2. Cấu hình bảng hiển thị
  tableColumns: TableColumn<Order>[] = [
    {
      key: 'order_code',
      label: 'Mã Đơn',
      type: 'badge',
      align: 'left',
    },
    {
      key: 'total_amount',
      label: 'Tổng Tiền',
      type: 'text',
      align: 'right',
      // Format số tiền sang VNĐ (VD: 150,000 ₫)
      value: (row: Order) =>
        new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(
          row.total_amount,
        ),
    },
    {
      key: 'delivery_type',
      label: 'Giao hàng',
      type: 'badge',
      align: 'center',
      value: (row: Order) => {
        const DeliveryLabels: Record<DeliveryType, string> = {
          [DeliveryType.STANDARD]: 'Tiêu chuẩn',
          [DeliveryType.EXPRESS]: 'Hỏa tốc',
        };
        return DeliveryLabels[row.delivery_type] || 'Không rõ';
      },
    },
    {
      key: 'status',
      label: 'Trạng thái',
      type: 'status',
      align: 'center',
    },
    {
      key: 'createdAt',
      label: 'Ngày tạo',
      type: 'text',
      align: 'center',
      // Format ngày tháng chuẩn Việt Nam
      value: (row: Order) => new Date(row.createdAt).toLocaleDateString('vi-VN'),
    },
    {
      key: 'actions',
      label: 'Thao tác',
      type: 'action',
      align: 'right',
    },
  ];

  handleTableAction(event: TableActionEvent<Order>) {
    console.log('Sếp vừa bấm nút:', event.action, 'với item:', event.item);
    const item = event.item;

    switch (event.action) {
      case 'add':
        this.router.navigate(['/admin/orders/create']);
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
              title: 'Delete Product?',
              text: `This action cannot be undone. Delete "${item.order_code}"?`,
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
