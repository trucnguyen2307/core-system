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

      /**
       * Lấy danh sách sản phẩm phân trang
       * Ép kiểu as any nếu BaseService trả về mảng đơn thuần để khớp với PaginatedResponse
       */
      paginate(params?: any): Observable<PaginatedResponse<Product>> {
        return this.getMany<Product>(this.endpoint, params) as any;
      }

      /**
       * Chi tiết sản phẩm theo ID (number)
       */
      getById(id: number): Observable<Product> {
        return this.getOne<Product>(this.endpoint, id);
      }

      /**
       * Thêm sản phẩm mới sử dụng CreateProductPayload
       */
      add(payload: CreateProductPayload): Observable<Product> {
        return this.create<Product>(this.endpoint, payload);
      }

      /**
       * Cập nhật sản phẩm sử dụng UpdateProductPayload
       */
     editByCode(code: string, payload: UpdateProductPayload): Observable<Product> {
    return this.http.put<Product>(`${this.baseUrl}${this.endpoint}/code/${code}`, payload);
  }

      /**
       * Xóa sản phẩm theo ID
       */
      remove(id: number): Observable<any> {
        return this.delete<any>(this.endpoint, id);
      }

      /**
       * Tìm kiếm theo mã code (Business Logic riêng)
       */
      getByCode(code: string): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}${this.endpoint}/code/${code}`);
  }
uploadImage(file: File, folder: string = 'product') { // Thêm mặc định là 'product'
  const formData = new FormData();
  formData.append('file', file);

  paginate(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<Product>> {
    return this.getPaginated<Product>(this.endpoint, params);
  }
}
  }
