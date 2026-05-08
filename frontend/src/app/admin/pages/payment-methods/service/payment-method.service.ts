import { Injectable } from '@angular/core';
import { BaseService } from 'src/app/core/services/base.service';
import { Observable } from 'rxjs';

import { PaginatedResponse } from '@models/pagination-model';
import { PaymentMethod } from '../model/payment-method.model';

@Injectable({ providedIn: 'root' })
export class PaymentMethodService extends BaseService {
  private readonly endpoint = '/admin/payment-methods';

  getAll(): Observable<PaymentMethod[]> {
    return this.getMany<PaymentMethod>(this.endpoint);
  }

  paginate(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<PaymentMethod>> {
    const finalParams = {
      ...params,
      orderBy: JSON.stringify([{ sort: 'ASC' }, { id: 'DESC' }]),
    };

    return this.getPaginated<PaymentMethod>(this.endpoint, finalParams);
  }

  getById(id: number): Observable<PaymentMethod> {
    return this.getOne<PaymentMethod>(this.endpoint, id);
  }

  add(payload: any): Observable<PaymentMethod> {
    return this.create<PaymentMethod>(this.endpoint, payload);
  }

  edit(id: number, payload: any): Observable<PaymentMethod> {
    return this.update<PaymentMethod>(this.endpoint, id, payload);
  }

  remove(id: number): Observable<{ id: string; softDeleted?: boolean; hardDeleted?: boolean }> {
    return this.delete<{ id: string; softDeleted?: boolean; hardDeleted?: boolean }>(
      this.endpoint,
      id,
    );
  }

  sort(id: string | number, sort: number) {
    return this.updateSort<PaymentMethod>(this.endpoint, id, sort);
  }
}
