import { Injectable } from '@angular/core';
import { BaseService } from 'src/app/core/services/base.service';

import { Observable } from 'rxjs';
import { Staff } from '../model/staff.model';
import { PaginatedResponse } from '@models/pagination-model';
import { CreateStaffPayload, UpdateStaffPayload } from '../model/staff.dto';

@Injectable({ providedIn: 'root' })
export class StaffService extends BaseService {
  private readonly endpoint = '/admin/staffs';

  getAll(): Observable<Staff[]> {
    return this.getMany<Staff>(this.endpoint);
  }

  paginate(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<Staff>> {
    const finalParams = {
      ...params,
      orderBy: JSON.stringify([{ sort: 'ASC' }]),
    };

    return this.getPaginated<Staff>(this.endpoint, finalParams);
  }

  getById(id: string): Observable<Staff> {
    return this.getOne<Staff>(this.endpoint, id);
  }

  add(payload: CreateStaffPayload): Observable<Staff> {
    return this.create<Staff>(this.endpoint, payload);
  }

  edit(id: string, payload: UpdateStaffPayload): Observable<Staff> {
    return this.update<Staff>(this.endpoint, id, payload);
  }

  remove(id: string): Observable<{ id: string; softDeleted?: boolean; hardDeleted?: boolean }> {
    return this.delete<{ id: string; softDeleted?: boolean; hardDeleted?: boolean }>(
      this.endpoint,
      id,
    );
  }

  toggleBlock(id: string): Observable<Staff> {
    return this.patch<Staff>('/admin/staffs/block', id, {});
  }

  sort(id: string | number, sort: number) {
    return this.updateSort<Staff>(this.endpoint, id, sort);
  }
}
