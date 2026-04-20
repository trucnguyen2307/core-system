import { Injectable } from '@angular/core';
import { BaseService } from 'src/app/core/services/base.service';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { DeliveryMethod } from '../model/delivery-method.model';

@Injectable({ providedIn: 'root' })
export class DeliveryMethodService extends BaseService {
  private readonly endpoint = '/admin/delivery-methods';

  paginate(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<DeliveryMethod>> {
    const finalParams = {
      ...params,
      orderBy: JSON.stringify([{ sort: 'ASC' }, { id: 'DESC' }]),
    };

    return this.getPaginated<DeliveryMethod>(this.endpoint, finalParams);
  }

  getById(id: number): Observable<DeliveryMethod> {
    return this.getOne<DeliveryMethod>(this.endpoint, id);
  }

  add(payload: any): Observable<DeliveryMethod> {
    return this.create<DeliveryMethod>(this.endpoint, payload);
  }

  edit(id: number, payload: any): Observable<DeliveryMethod> {
    return this.update<DeliveryMethod>(this.endpoint, id, payload);
  }

  remove(id: number): Observable<{ id: number; softDeleted?: boolean; hardDeleted?: boolean }> {
    return this.delete<{ id: number; softDeleted?: boolean; hardDeleted?: boolean }>(
      this.endpoint,
      id,
    );
  }

  sort(id: string | number, sort: number) {
    return this.updateSort<DeliveryMethod>(this.endpoint, id, sort);
  }
}
