import { Injectable } from '@angular/core';
import { BaseService } from 'src/app/core/services/base.service';
import { Observable } from 'rxjs';
import { PaymentHistory } from '../model/payment_history.moddel';
import { PaginatedResponse } from '@models/pagination-model';

@Injectable({ providedIn: 'root' })
export class PaymentHistoryService extends BaseService {
  private readonly endpoint = '/admin/payments';

  getAll(): Observable<PaymentHistory[]> {
    return this.getMany<PaymentHistory>(this.endpoint);
  }

  getById(id: number): Observable<PaymentHistory> {
    return this.getOne<PaymentHistory>(this.endpoint, id);
  }

  remove(id: number): Observable<PaymentHistory> {
    return this.delete<PaymentHistory>(this.endpoint, id);
  }
  getPaymentPaginated(params?: any): Observable<PaginatedResponse<PaymentHistory>> {
    return super.getPaginated<PaymentHistory>(this.endpoint, params);
  }
}
