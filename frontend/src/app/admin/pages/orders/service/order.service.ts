import { Injectable } from '@angular/core';
import { BaseService } from 'src/app/core/services/base.service';

import { Observable } from 'rxjs';
import { Order, OrderStatus } from '../model/order.model';

@Injectable({ providedIn: 'root' })
export class OrderService extends BaseService {
  private readonly endpoint = '/admin/orders';

    getAll(params?: any): Observable<Order[]> {
    return this.getMany<Order>(this.endpoint, params);
  }

  /**
   * Lấy chi tiết đơn hàng theo ID (UUID)
   */
  getById(id: string): Observable<Order> {
    return this.getOne<Order>(this.endpoint, id);
  }

  /**
   * Tạo đơn hàng mới
   * Payload sẽ bao gồm user_id, product_id (GA00001), delivery_type...
   */
  add(payload: any): Observable<Order> {
    return this.create<Order>(this.endpoint, payload);
  }

  /**
   * Cập nhật thông tin đơn hàng (PUT)
   */
  edit(id: string, payload: Partial<Order>): Observable<Order> {
    return this.update<Order>(this.endpoint, id, payload);
  }

  /**
   * Cập nhật trạng thái đơn hàng (PATCH)
   * Khớp với hàm updateStatus ở Backend NestJS của Neo
   */
  changeStatus(id: string, status: OrderStatus): Observable<any> {
    return this.patch<any>(`${this.endpoint}/status`, id, { status });
  }

  /**
   * Xóa đơn hàng
   */
  remove(id: string): Observable<Order> {
    return this.delete<Order>(this.endpoint, id);
  }
}
