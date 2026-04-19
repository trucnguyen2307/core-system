import { Injectable } from '@angular/core';
import { BaseService } from 'src/app/core/services/base.service';
import { Observable } from 'rxjs';
// Nhớ import lại đường dẫn model cho đúng với vị trí file mới nhé
import { Product } from 'src/app/admin/pages/products/model/product.model';
import { PaginatedResponse } from '@models/pagination-model';
import { Category } from '@admin/pages/categories/model/category.model';

@Injectable({ providedIn: 'root' })
export class ClientProductService extends BaseService {
  // 1. CHỈ ĐỊNH ĐÚNG ENDPOINT CỦA CLIENT MÀ BE VỪA MỞ
  private readonly endpoint = '/client/products';

  // 2. CHỈ CẦN HÀM LẤY DANH SÁCH (Không cần Add/Edit/Delete)
  paginate(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<Product>> {
    // Gửi param lên cho Backend xử lý
    return this.getPaginated<Product>(this.endpoint, params);
  }

  // 3. HÀM LẤY CHI TIẾT 1 SẢN PHẨM (Dùng cho trang Product Detail sau này)
  getById(id: number): Observable<Product> {
    return this.getOne<Product>(this.endpoint, id);
  }
}
