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

  /**
   * Lấy danh sách đơn hàng có phân trang (Cực kỳ quan trọng cho TableList)
   * Hàm này sẽ được nhúng thẳng vào thuộc tính [fetch] của app-table-list
   */
  paginate(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<Order>> {
    return this.getPaginated<Order>(this.endpoint, params);
  }

  /**
   * Lấy chi tiết đơn hàng theo ID (UUID)
   */
  getById(id: string): Observable<Order> {
    return this.getOne<Order>(this.endpoint, id);
  }

  /**
   * Tạo đơn hàng mới
   * Nên dùng DTO rõ ràng thay vì 'any' nếu có
   */
  add(payload: any): Observable<Order> {
    // Thay 'any' bằng 'CreateOrderDto' nếu có
    return this.create<Order>(this.endpoint, payload);
  }

  /**
   * Cập nhật toàn bộ thông tin đơn hàng (PUT)
   */
  edit(id: string, payload: Partial<Order>): Observable<Order> {
    // Thay 'Partial<Order>' bằng 'UpdateOrderDto' nếu có
    return this.update<Order>(this.endpoint, id, payload);
  }

  /**
   * Cập nhật nhanh trạng thái đơn hàng (PATCH)
   * Gọi API: PATCH /admin/orders/:id/status
   */
  changeStatus(id: string, status: OrderStatus): Observable<any> {
    // Tham số 1: endpoint ('/admin/orders')
    // Tham số 2: id (Ghép thêm '/status' để BaseService tự nối chuỗi URL)
    // Tham số 3: payload ({ status })
    return this.patch<any>(this.endpoint, `${id}/status`, { status });
  }

  /**
   * Xóa đơn hàng (Soft/Hard delete phụ thuộc Backend)
   */
  remove(id: string): Observable<{ id: string; softDeleted?: boolean; hardDeleted?: boolean }> {
    return this.delete<{ id: string; softDeleted?: boolean; hardDeleted?: boolean }>(
      this.endpoint,
      id,
    );
  }
}
