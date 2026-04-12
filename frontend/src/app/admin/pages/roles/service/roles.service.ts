import { Injectable } from '@angular/core';
import { BaseService } from '@core/services/base.service';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { Role } from '../model/role.model';

@Injectable({ providedIn: 'root' })
export class RolesService extends BaseService {
  private readonly endpoint = '/admin/roles';

  paginate(params: { page?: number; limit?: number; [key: string]: any }): Observable<
    PaginatedResponse<Role>
  > {
    return this.getPaginated<Role>(this.endpoint, params);
  }
}

