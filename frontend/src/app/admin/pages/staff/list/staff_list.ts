import { CommonModule } from '@angular/common';
import { Component, ViewChild, inject } from '@angular/core';
import { NgIconsModule } from '@ng-icons/core';
import { Router } from '@angular/router';
import { Staff } from '../model/staff.model';
import { StaffService } from '../service/staff.service';
// Import Component Table của bạn vào đây
import {
  TableActionEvent,
  TableColumn,
} from '@admin/components/table-list/model/table-list.interface';
import { TableListComponent } from '@admin/components/table-list/table-list';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import Swal from 'sweetalert2';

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
    { key: 'role', label: 'Phân quyền', type: 'badge' },
    { key: 'status', label: 'Trạng thái', type: 'status', align: 'center' },
    { key: 'actions', label: 'Thao tác', type: 'action', align: 'right' },
  ];

  listStaffs: (params: { page: number; limit: number }) => Observable<PaginatedResponse<Staff>> = (
    params,
  ) => this.staffService.paginate(params);

  // Hàm xử lý khi click vào các nút trên bảng
  handleTableAction(event: TableActionEvent<Staff>) {
    if (event.action === 'edit') {
      if (!event.item?.id) return;
      this.router.navigate(['/admin/staffs/edit', event.item.id]);
    } else if (event.action === 'delete') {
      if (!event.item?.id) return;
      Swal.fire({
        title: 'Xác nhận xóa?',
        text: `Bạn có chắc muốn xóa nhân viên "${event.item.name ?? event.item.email}" không?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#000',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Xóa',
        cancelButtonText: 'Hủy',
      }).then((result) => {
        if (!result.isConfirmed) return;
        this.staffService.remove(event.item!.id).subscribe({
          next: () => {
            Swal.fire({ icon: 'success', title: 'Đã xóa', timer: 1200, showConfirmButton: false });
            this.table?.refresh();
          },
          error: () => {
            Swal.fire({ icon: 'error', title: 'Xóa thất bại', confirmButtonColor: '#000' });
          },
        });
      });
    } else if (event.action === 'add') {
      this.router.navigate(['/admin/staffs/create']);
    }
  }
}
