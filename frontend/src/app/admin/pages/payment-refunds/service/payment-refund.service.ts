import { Injectable } from '@angular/core';
import { BaseService } from '@core/services/base.service';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { PaymentRefund } from '../model/payment-refund.model';

@Injectable({ providedIn: 'root' })
export class PaymentRefundService extends BaseService {
  private readonly endpoint = '/admin/payment-refunds';

  getAll(): Observable<PaymentRefund[]> {
    return this.getMany<PaymentRefund>(this.endpoint);
  }

  paginate(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<PaymentRefund>> {
    return this.getPaginated<PaymentRefund>(this.endpoint, {
      ...params,
      orderBy: JSON.stringify([{ createdAt: 'DESC' }]),
    });
  }

  getById(id: string | number): Observable<PaymentRefund> {
    return this.getOne<PaymentRefund>(this.endpoint, id);
  }

  updateStatus(
    id: string | number,
    status: string,
    payload?: { transaction_code?: string; failure_reason?: string },
  ): Observable<PaymentRefund> {
    return this.patch<PaymentRefund>(`${this.endpoint}/update-status`, id, { status, ...payload });
  }
}
