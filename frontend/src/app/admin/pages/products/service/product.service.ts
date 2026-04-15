import { Injectable } from '@angular/core';
import { BaseService } from 'src/app/core/services/base.service';
import { Observable } from 'rxjs';
import { Product } from '../model/product.model';
import { PaginatedResponse } from '@models/pagination-model';

@Injectable({ providedIn: 'root' })
export class ProductService extends BaseService {
  private readonly endpoint = '/admin/products';

  // Lấy danh sách sản phẩm (có phân trang)
  getAll(params?: any): Observable<any> {
    return this.getMany<Product>(this.endpoint, params);
  }

  // Lấy chi tiết sản phẩm qua mã (Ví dụ: GA00001)
  // Trong product.service.ts
  getByCode(code: string): Observable<Product> {
    // Thay vì return this.getOne(...), hãy thử gọi trực tiếp để debug
    return this.http.get<Product>(`${this.baseUrl}/admin/products/${code}`);
  }

  // Thêm mới sản phẩm
  add(payload: Partial<Product>): Observable<Product> {
    return this.create<Product>(this.endpoint, payload);
  }

  // Sửa sản phẩm theo mã
  edit(code: string, payload: Partial<Product>): Observable<Product> {
    return this.update<Product>(this.endpoint, code, payload);
  }

  // Xóa sản phẩm theo mã
  remove(code: string): Observable<any> {
    return this.delete<any>(this.endpoint, code);
  }

  paginate(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<Product>> {
    return this.getPaginated<Product>(this.endpoint, params);
  }
}
