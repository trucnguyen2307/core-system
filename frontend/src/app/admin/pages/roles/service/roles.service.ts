import { Injectable } from '@angular/core';
import { BaseService } from '@core/services/base.service'; // Đường dẫn của bạn
import { Role } from '../model/role.model';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';

@Injectable({ providedIn: 'root' })
export class RolesService extends BaseService {
  private readonly endpoint = '/admin/roles'; // Định nghĩa endpoint duy nhất tại đây

  // Hàm paginate cho danh sách
  paginate(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<Role>> {
    const finalParams = {
      ...params,
      orderBy: JSON.stringify([{ sort: 'ASC' }, { id: 'DESC' }]),
    };

    return this.getPaginated<Role>(this.endpoint, finalParams);
  }

  // Hàm lấy chi tiết
  getById(id: string | number) {
    return this.getOne<Role>(this.endpoint, id);
  }

  // Hàm tạo mới (Chuyển tiếp vào BaseService.create)
  add(payload: any): Observable<Role> {
    return this.create<Role>(this.endpoint, payload);
  }

  // Hàm cập nhật (Chuyển tiếp vào BaseService.update)
  edit(id: string | number, payload: any): Observable<Role> {
    return this.update<Role>(this.endpoint, id, payload);
  }

  // Hàm xóa
  remove(
    id: string | number,
  ): Observable<{ id: string; softDeleted?: boolean; hardDeleted?: boolean }> {
    return this.delete<{ id: string; softDeleted?: boolean; hardDeleted?: boolean }>(
      this.endpoint,
      id,
    );
  }

  sort(id: string | number, sort: number) {
    return this.updateSort<Role>(this.endpoint, id, sort);
  }
}
