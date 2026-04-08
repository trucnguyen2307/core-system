// src/app/admin/pages/staff/services/staff.service.ts
import { Injectable } from '@angular/core';
import { BaseService } from 'src/app/core/services/base.service';

import { Observable } from 'rxjs';
import { Staff } from '../model/staff.model';

@Injectable({ providedIn: 'root' })
export class StaffService extends BaseService {
  private readonly endpoint = '/admin/staffs';

  getAll(): Observable<Staff[]> {
    return this.getMany<Staff>(this.endpoint);
  }

  getById(id: string): Observable<Staff> {
    return this.getOne<Staff>(this.endpoint, id);
  }

  add(payload: Partial<Staff>): Observable<Staff> {
    return this.create<Staff>(this.endpoint, payload);
  }

  edit(id: string, payload: Partial<Staff>): Observable<Staff> {
    return this.update<Staff>(this.endpoint, id, payload);
  }

  remove(id: string): Observable<Staff> {
    return this.delete<Staff>(this.endpoint, id);
  }
}
