import { Injectable } from '@angular/core';
import { BaseService } from 'src/app/core/services/base.service';

import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { User } from '../model/user.model';
import { CreateUserPayload, UpdateUserPayload } from '../model/user.dto';

@Injectable({ providedIn: 'root' })
export class UserService extends BaseService {
  private readonly endpoint = '/admin/users';

  paginate(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<User>> {
    const finalParams = {
      ...params,
      orderBy: JSON.stringify([{ sort: 'ASC' }, { createdAt: 'DESC' }]),
    };

    return this.getPaginated<User>(this.endpoint, finalParams);
  }

  getById(id: string): Observable<User> {
    return this.getOne<User>(this.endpoint, id);
  }

  add(payload: CreateUserPayload): Observable<User> {
    return this.create<User>(this.endpoint, payload);
  }

  edit(id: string, payload: UpdateUserPayload): Observable<User> {
    return this.update<User>(this.endpoint, id, payload);
  }

  remove(id: string): Observable<{ id: string; softDeleted?: boolean; hardDeleted?: boolean }> {
    return this.delete<{ id: string; softDeleted?: boolean; hardDeleted?: boolean }>(
      this.endpoint,
      id,
    );
  }

  toggleBlock(id: string): Observable<User> {
    return this.patch<User>('/admin/users/block', id, {});
  }

  sort(id: string | number, sort: number) {
    return this.updateSort<User>(this.endpoint, id, sort);
  }
  getTrafficStats(): Observable<any[]> {
    return this.getMany<any>(`${this.endpoint}/analytics/traffic`);
  }

  getDashboardStats(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}${this.endpoint}/analytics/dashboard`);
  }
}
