import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject, signal } from '@angular/core';
import { NgIconsModule } from '@ng-icons/core';
import { Staff } from '../model/staff.model';
import { StaffService } from '../service/staff.service';
// Import Component Table của bạn vào đây
import {
  TableActionEvent,
  TableColumn,
} from '@admin/components/table-list/model/table-list.interface';
import { TableListComponent } from '@admin/components/table-list/table-list';

@Component({
  selector: 'app-staff-list',
  standalone: true,
  // Thêm TableListComponent vào mảng imports
  imports: [CommonModule, NgIconsModule, TableListComponent],
  templateUrl: './staff_list.html',
})
export class StaffList implements OnInit {
  private staffService = inject(StaffService);
  private cdr = inject(ChangeDetectorRef);

  readonly staffColumns: TableColumn[] = [
    { key: 'info', label: 'Thông tin', type: 'info', align: 'left' },
    { key: 'role', label: 'Phân quyền', type: 'badge' },
    { key: 'status', label: 'Trạng thái', type: 'status', align: 'center' },
    { key: 'actions', label: 'Thao tác', type: 'action', align: 'right' },
  ];

  staffs = signal<Staff[]>([]);
  loading = signal<boolean>(false);

  // Thêm các thông số cho Pagination
  totalItems = signal<number>(0);
  currentPage = signal<number>(1);

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.loading.set(true);
    this.staffService.getAll().subscribe({
      next: (data) => {
        this.staffs.set(data);
        this.totalItems.set(data.length);
        this.loading.set(false);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Lỗi:', err);
        this.loading.set(false);
        this.cdr.detectChanges();
      },
    });
  }

  // Hàm xử lý khi click vào các nút trên bảng
  handleTableAction(event: TableActionEvent) {
    if (event.action === 'edit') {
      console.log('Sửa nhân viên:', event.item);
    } else if (event.action === 'delete') {
      console.log('Xóa nhân viên:', event.item);
    } else if (event.action === 'add') {
      console.log('Mở modal thêm mới');
    }
  }
}
