// src/app/admin/pages/orders/service/order.service.ts
import { Injectable } from '@angular/core';
import { BaseService } from 'src/app/core/services/base.service';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { Order, OrderStatus } from '../model/order.model';
// Nếu có file DTO riêng (như CreateOrderDto, UpdateOrderDto) thì import vào đây
// import { CreateOrderDto, UpdateOrderDto } from '../model/order.dto';

@Injectable({ providedIn: 'root' })
export class OrderService extends BaseService {
  private readonly endpoint = '/admin/orders';

  /**
   * Lấy danh sách tất cả đơn hàng (ít dùng cho Table, thường dùng cho Dropdown)
   */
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
      orderBy: JSON.stringify([{ sort: 'ASC' }, { id: 'DESC' }]),
    };

    return this.getPaginated<Order>(this.endpoint, finalParams);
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
}
