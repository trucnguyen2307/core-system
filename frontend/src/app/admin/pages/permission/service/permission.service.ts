import { Injectable } from '@angular/core';
import { BaseService } from '@core/services/base.service';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { Permission } from '../model/permission.model';

@Injectable({ providedIn: 'root' })
export class PermissionService extends BaseService {
  private readonly endpoint = '/admin/permissions';

  paginate(params: { page?: number; limit?: number; [key: string]: any }): Observable<
    PaginatedResponse<Permission>
  > {
    return this.getPaginated<Permission>(this.endpoint, params);
  }
}

