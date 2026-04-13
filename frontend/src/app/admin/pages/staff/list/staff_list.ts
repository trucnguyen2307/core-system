import { CommonModule } from '@angular/common';
import { Component, ViewChild, inject } from '@angular/core';
import { NgIconsModule } from '@ng-icons/core';
import { Router } from '@angular/router';
import { Staff } from '../model/staff.model';
import { StaffService } from '../service/staff.service';
import {
  TableActionEvent,
  TableColumn,
} from '@admin/components/table-list/model/table-list.interface';
import { TableListComponent } from '@admin/components/table-list/table-list';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { ActionHelper } from '@core/utils/action.helper';

@Component({
  selector: 'app-staff-list',
  standalone: true,
  // Thêm TableListComponent vào mảng imports
  imports: [CommonModule, NgIconsModule, TableListComponent],
  templateUrl: './staff_list.html',
})
export class StaffList {
  private staffService = inject(StaffService);
  private router = inject(Router);

  @ViewChild(TableListComponent) private table?: TableListComponent<Staff>;

  readonly staffColumns: TableColumn<Staff>[] = [
    { key: 'info', label: 'Thông tin', type: 'info', align: 'left' },
    { key: 'role', label: 'Phân quyền', type: 'badge', align: 'center' },
    { key: 'status', label: 'Trạng thái', type: 'status', align: 'center' },
    { key: 'actions', label: 'Thao tác', type: 'action', align: 'right' },
  ];

  // Truy vấn dữ liệu có phân trang
  listStaffs: (params: { page: number; limit: number }) => Observable<PaginatedResponse<Staff>> = (
    params,
  ) => this.staffService.paginate(params);

  // Hàm xử lý khi click vào các nút trên bảng
  handleTableAction(event: TableActionEvent<Staff>) {
    const item = event.item;

    switch (event.action) {
      case 'add':
        this.router.navigate(['/admin/staffs/create']);
        break;

      case 'edit':
        if (item?.id) {
          this.router.navigate(['/admin/staffs/edit', item.id]);
        }
        break;

      case 'delete':
        if (item?.id) {
          ActionHelper.confirmDelete(item.name ?? item.email ?? 'Nhân viên này', () =>
            this.staffService.remove(item.id),
          ).subscribe({
            next: () => this.table?.refresh(),
          });
        }
        break;
    }
  }
}
