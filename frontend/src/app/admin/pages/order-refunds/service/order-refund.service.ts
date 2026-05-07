import { Injectable } from '@angular/core';
import { BaseService } from 'src/app/core/services/base.service';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { OrderRefund } from '../model/order-refund.model';

@Injectable({ providedIn: 'root' })
export class OrderRefundService extends BaseService {
  private readonly endpoint = '/admin/order-refunds';

  getAll(): Observable<OrderRefund[]> {
    return this.getMany<OrderRefund>(this.endpoint);
  }

  paginate(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<OrderRefund>> {
    const finalParams = {
      ...params,
      orderBy: JSON.stringify([{ sort: 'ASC' }, { createdAt: 'DESC' }]),
    };

    return this.getPaginated<OrderRefund>(this.endpoint, finalParams);
  }

  getById(id: string): Observable<OrderRefund> {
    return this.getOne<OrderRefund>(this.endpoint, id);
  }

  edit(id: string, payload: any): Observable<OrderRefund> {
    return this.update<OrderRefund>(this.endpoint, id, payload);
  }

  updateStatus(id: string | number, status: string, staffNote?: string): Observable<any> {
    return this.patch<any>(`${this.endpoint}/update-status`, id, { status, staff_note: staffNote });
  }

  remove(id: number): Observable<{ id: string; softDeleted?: boolean; hardDeleted?: boolean }> {
    return this.delete<{ id: string; softDeleted?: boolean; hardDeleted?: boolean }>(
      this.endpoint,
      id,
    );
  }

  sort(id: string | number, sort: number) {
    return this.updateSort<OrderRefund>(this.endpoint, id, sort);
  }
}
