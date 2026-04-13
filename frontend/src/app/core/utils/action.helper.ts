import Swal from 'sweetalert2';
import { Observable, filter, switchMap, tap } from 'rxjs';

export class ActionHelper {
  static confirmDelete(name: string, deleteFn: () => Observable<any>): Observable<any> {
    return new Observable((observer) => {
      Swal.fire({
        title: 'Xác nhận xóa?',
        text: `Bạn có chắc muốn xóa "${name}" không?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#000',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Xóa',
        cancelButtonText: 'Hủy',
      }).then((result) => {
        if (result.isConfirmed) {
          deleteFn().subscribe({
            next: (res) => {
              Swal.fire({
                icon: 'success',
                title: 'Đã xóa',
                timer: 1200,
                showConfirmButton: true,
              });
              observer.next(res);
              observer.complete();
            },
            error: (err) => {
              Swal.fire({
                icon: 'error',
                title: 'Lỗi',
                text: 'Thao tác thất bại',
                showCancelButton: true,
              });
              observer.error(err);
            },
          });
        } else {
          observer.complete();
        }
      });
    });
  }
}
