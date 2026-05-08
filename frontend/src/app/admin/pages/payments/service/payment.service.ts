import { Injectable } from '@angular/core';
import { BaseService } from 'src/app/core/services/base.service';
import { Observable } from 'rxjs';
import { Payment } from '../model/payment.model';
import { PaginatedResponse } from '@models/pagination-model';

@Injectable({ providedIn: 'root' })
export class PaymentService extends BaseService {
  private readonly endpoint = '/admin/payments';

  getAll(): Observable<Payment[]> {
    return this.getMany<Payment>(this.endpoint);
  }

  paginate(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<Payment>> {
    const finalParams = {
      ...params,
      orderBy: JSON.stringify([{ createdAt: 'DESC' }]),
    };

    return this.getPaginated<Payment>(this.endpoint, finalParams);
  }

  getById(id: string): Observable<Payment> {
    return this.getOne<Payment>(this.endpoint, id);
  }

  add(payload: any): Observable<Payment> {
    return this.create<Payment>(this.endpoint, payload);
  }

  edit(id: string, payload: any): Observable<Payment> {
    return this.update<Payment>(this.endpoint, id, payload);
  }

  sort(id: string | number, sort: number) {
    return this.updateSort<Payment>(this.endpoint, id, sort);
  }
}
