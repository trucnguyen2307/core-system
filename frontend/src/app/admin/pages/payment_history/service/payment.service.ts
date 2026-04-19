import { Injectable } from '@angular/core';
import { BaseService } from 'src/app/core/services/base.service';
import { Observable } from 'rxjs';
import { PaymentHistory } from '../model/payment_history.moddel';
<<<<<<< Updated upstream
import { PaginatedResponse } from '@models/pagination-model';
=======
>>>>>>> Stashed changes

@Injectable({ providedIn: 'root' })
export class PaymentHistoryService extends BaseService {
  private readonly endpoint = '/admin/payments';

<<<<<<< Updated upstream
=======
  getAll(): Observable<PaymentHistory[]> {
    return this.getMany<PaymentHistory>(this.endpoint);
  }

>>>>>>> Stashed changes
  getById(id: number): Observable<PaymentHistory> {
    return this.getOne<PaymentHistory>(this.endpoint, id);
  }

  remove(id: number): Observable<PaymentHistory> {
    return this.delete<PaymentHistory>(this.endpoint, id);
  }
<<<<<<< Updated upstream
  getPaymentPaginated(params?: any): Observable<PaginatedResponse<PaymentHistory>> {
    return super.getPaginated<PaymentHistory>(this.endpoint, params);
  }
=======
>>>>>>> Stashed changes
}
