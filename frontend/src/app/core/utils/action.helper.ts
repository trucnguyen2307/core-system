import Swal, { SweetAlertIcon } from 'sweetalert2';
import { Observable, from } from 'rxjs';
import { filter, switchMap, tap } from 'rxjs/operators';

export class ActionHelper {
  static confirm(
    configs: {
      title: string;
      text: string;
      icon?: SweetAlertIcon;
      confirmButtonText?: string;
      confirmButtonColor?: string;
    },
    actionFn: () => Observable<any>,
  ): Observable<any> {
    return from(
      Swal.fire({
        title: configs.title,
        text: configs.text,
        icon: configs.icon || 'warning',
        showCancelButton: true,
        confirmButtonColor: configs.confirmButtonColor || '#ff3838',
        cancelButtonColor: '#6b7280',
        confirmButtonText: configs.confirmButtonText || 'Confirm',
        cancelButtonText: 'Cancel',
      }),
    ).pipe(
      filter((result) => result.isConfirmed),
      switchMap(() => actionFn()),
      tap({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Success!',
            text: 'The action has been completed successfully.',
            confirmButtonColor: '#111827',
            confirmButtonText: 'OK',
            showConfirmButton: true,
            timer: undefined,
          });
        },
        error: (err) => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: err?.error?.message || 'Something went wrong!',
            confirmButtonColor: '#111827',
          });
        },
      }),
    );
  }
}
