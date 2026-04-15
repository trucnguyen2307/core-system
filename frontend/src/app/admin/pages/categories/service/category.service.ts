import { Injectable } from '@angular/core';
import { BaseService } from 'src/app/core/services/base.service';
import { Observable } from 'rxjs';
import { Category } from '../model/category.model';
import { CreateCategoryPayload, UpdateCategoryPayload } from '../model/category.dto';
import { PaginatedResponse } from '@models/pagination-model';
import { Product } from '@admin/pages/products/model/product.model';

@Injectable({ providedIn: 'root' })
export class CategoryService extends BaseService {
// SỬA LẠI HÀM NÀY:
  getAll(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.baseUrl}${this.endpoint}`);
  }
  private readonly endpoint = '/admin/categories';

  paginate(params?: any): Observable<PaginatedResponse<Category>> {
    return this.getMany<Category>(this.endpoint, params) as any;
  }

  getById(id: number): Observable<Category> {
    return this.getOne<Category>(this.endpoint, id);
  }


  add(payload: CreateCategoryPayload): Observable<Category> {
    return this.create<Category>(this.endpoint, payload);
  }

// Trong CategoryService
getByCode(code: string): Observable<Category> {
  // Sửa từ: ${this.endpoint}/${code}
  // Thành:
  return this.http.get<Category>(`${this.baseUrl}${this.endpoint}/code/${code}`);
}

// Tương tự cho hàm Edit nếu bạn dùng code để update
editByCode(code: string, payload: any): Observable<Category> {
  return this.http.put<Category>(`${this.baseUrl}${this.endpoint}/code/${code}`, payload);
}

  remove(id: number): Observable<any> {
    return this.delete(this.endpoint, id);
  }
  uploadImage(file: File, folder: string = 'product') { // Thêm mặc định là 'product'
  const formData = new FormData();
  formData.append('file', file);

  const token = localStorage.getItem('access_token');

  // Thêm ?folder=${folder} vào cuối URL
  return this.http.post<{ url: string }>(
    `http://localhost:3000/api/admin/media/upload?folder=${folder}`,
    formData,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
}
}
