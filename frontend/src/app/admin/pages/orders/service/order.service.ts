import { Injectable } from '@angular/core';
import { BaseService } from 'src/app/core/services/base.service';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { Order } from '../model/order.model';

@Injectable({ providedIn: 'root' })
export class OrderService extends BaseService {
  private readonly endpoint = '/admin/orders';
  private readonly endpoinRefund = '/admin/order-items';

  getAll(): Observable<Order[]> {
    return this.getMany<Order>(this.endpoint);
  }

  paginate(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<Order>> {
    const finalParams = {
      ...params,
      orderBy: JSON.stringify([{ sort: 'ASC' }, { createdAt: 'DESC' }]),
    };

    return this.getPaginated<Order>(this.endpoint, finalParams);
  }

  paginateOrderRefund(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<Order>> {
    const finalParams = {
      ...params,
      orderBy: JSON.stringify([{ sort: 'ASC' }, { createdAt: 'DESC' }]),
    };

    return this.getPaginated<Order>(this.endpoinRefund, finalParams);
  }

  getById(id: string): Observable<Order> {
    return this.getOne<Order>(this.endpoint, id);
  }

  edit(id: string, payload: any): Observable<Order> {
    return this.update<Order>(this.endpoint, id, payload);
  }

  remove(id: string): Observable<{ id: string; softDeleted?: boolean; hardDeleted?: boolean }> {
    return this.delete<{ id: string; softDeleted?: boolean; hardDeleted?: boolean }>(
      this.endpoint,
      id,
    );
  }

  sort(id: string | number, sort: number) {
    return this.updateSort<Order>(this.endpoint, id, sort);
  }


  confirmOrder(id: string): Observable<any> {
    return this.patch<any>(`${this.endpoint}/confirm`, id, {});
  }

  cancelOrder(id: string): Observable<any> {
    return this.patch<any>(`${this.endpoint}/cancel`, id, {});
  }


  getRevenueStats(period: string = 'year'): Observable<any[]> {
    return this.getMany<any>(`${this.endpoint}/analytics/revenue`, { params: { period } });

  }
}
