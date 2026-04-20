// src/app/admin/pages/orders/service/order.service.ts
import { Injectable } from '@angular/core';
import { BaseService } from 'src/app/core/services/base.service';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { Delivery, DeliveryStatus } from '../model/delivery.model';

@Injectable({ providedIn: 'root' })
export class DeliveryService extends BaseService {
  private readonly endpoint = '/admin/deliveries';

  getAll(): Observable<Delivery[]> {
    return this.getMany<Delivery>(this.endpoint);
  }

  paginate(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<Delivery>> {
    const finalParams = {
      ...params,
      orderBy: JSON.stringify([{ sort: 'ASC' }, { createdAt: 'DESC' }]),
    };

    return this.getPaginated<Delivery>(this.endpoint, finalParams);
  }

  getById(id: number): Observable<Delivery> {
    return this.getOne<Delivery>(this.endpoint, id);
  }

  edit(id: number, payload: any): Observable<Delivery> {
    return this.update<Delivery>(this.endpoint, id, payload);
  }

  updateStatus(id: number, status: DeliveryStatus, fail_reason?: string): Observable<Delivery> {
    const payload = {
      status,
      fail_reason: fail_reason || null,
    };

    return this.patch<Delivery>(`${this.endpoint}/status`, id, payload);
  }

  cancel(id: number, status: DeliveryStatus): Observable<Delivery> {
    return this.patch<Delivery>(`${this.endpoint}/status`, id, { status });
  }

  remove(id: number): Observable<{ id: string; softDeleted?: boolean; hardDeleted?: boolean }> {
    return this.delete<{ id: string; softDeleted?: boolean; hardDeleted?: boolean }>(
      this.endpoint,
      id,
    );
  }

  sort(id: string | number, sort: number) {
    return this.updateSort<Delivery>(this.endpoint, id, sort);
  }
}
