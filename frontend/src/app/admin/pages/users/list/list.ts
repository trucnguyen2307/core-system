import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TableListComponent } from '@admin/components/table-list/table-list';
import {
  TableActionEvent,
  TableColumn,
} from '@admin/components/table-list/model/table-list.interface';
import { UserService } from '../service/user.service';
import { User } from '../model/user.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [CommonModule, TableListComponent],
  templateUrl: './list.html',
})
export class UserListComponent {
  private userService = inject(UserService);
  private router = inject(Router);

  fetchData = (params: any) => this.userService.paginate(params);

  tableColumns: TableColumn<User>[] = [
    {
      key: 'info',
      label: 'Khách hàng',
      type: 'info', // Dùng type info để hiển thị Name + Email + Avatar tròn
      align: 'left',
      value: (row: User) => ({
        name: row.fullName,
        email: row.email,
        avatar: row.avatar,
        status: row.status.toLowerCase(), // Để lấy màu chấm trạng thái
      }),
    },
    {
      key: 'phone',
      label: 'Số điện thoại',
      type: 'text',
      align: 'center',
      value: (row: User) => row.phone || 'Chưa cập nhật',
    },
    {
      key: 'status',
      label: 'Trạng thái',
      type: 'status',
      align: 'center',
    },
    {
      key: 'createdAt',
      label: 'Ngày tham gia',
      type: 'text',
      align: 'center',
      value: (row: User) => new Date(row.createdAt).toLocaleDateString('vi-VN'),
    },
    {
      key: 'actions',
      label: 'Thao tác',
      type: 'action',
      align: 'right',
    },
  ];

  onTableAction(event: TableActionEvent<User>) {
    if (event.action === 'add') {
      this.router.navigate(['/admin/users/create']);
    } else if (event.action === 'edit' && event.item) {
      this.router.navigate(['/admin/users', event.item.id]);
    } else if (event.action === 'delete' && event.item) {
      // 👇 CHÌA KHÓA: "Đóng băng" item vào một biến const để TypeScript yên tâm 100%
      const userToDelete = event.item;

      Swal.fire({
        title: 'Xóa khách hàng?',
        text: `Bạn có chắc muốn xóa tài khoản ${userToDelete.email}?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Đồng ý',
        cancelButtonText: 'Hủy',
        confirmButtonColor: '#ef4444',
      }).then((result) => {
        if (result.isConfirmed) {
          // Gọi API xóa bằng biến đã đóng băng
          this.userService.delete(userToDelete.id).subscribe({
            next: () => {
              Swal.fire('Đã xóa', 'Khách hàng đã được xóa khỏi hệ thống', 'success');
              // Refresh table logic
              window.location.reload();
            },
            error: () => Swal.fire('Lỗi', 'Không thể xóa khách hàng này', 'error'),
          });
        }
      });
    }
  }
}
