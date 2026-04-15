import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

@Injectable({ providedIn: 'root' })
export class DialogService {

  // Hàm này dùng chung cho mọi chỗ cần xóa
  confirmDelete(name: string) {
    return Swal.fire({
      title: 'Xác nhận xóa?',
      text: `Bạn có chắc muốn xóa "${name}" không?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#000', // Giữ tone đen trắng của Éternelle
      cancelButtonColor: '#d33',
      confirmButtonText: 'Đồng ý',
      cancelButtonText: 'Hủy',
      // Nếu bạn đã viết CSS cho Swal trong styles.scss thì gọi class ở đây
      customClass: {
        popup: 'eternelle-popup',
        confirmButton: 'eternelle-btn-confirm',
        cancelButton: 'eternelle-btn-cancel'
      },
      buttonsStyling: false
    });
  }
}
