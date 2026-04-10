import { Injectable } from '@angular/core';
import { BaseService } from 'src/app/core/services/base.service';
import { Observable } from 'rxjs';
import { Category } from '../model/category.model';

@Injectable({ providedIn: 'root' })
export class CategoryService extends BaseService {
  private readonly endpoint = '/admin/categories';

getAll(): Observable<any> {
  return this.getMany<any>(this.endpoint);
}

  getByCode(code: string): Observable<Category> {
   return this.http.get<Category>(`${this.baseUrl}/admin/categories/${code}`);
  }

  add(payload: Partial<Category>): Observable<Category> {
    return this.create<Category>(this.endpoint, payload);
  }

  edit(code: string, payload: Partial<Category>): Observable<Category> {
    return this.update<Category>(this.endpoint, code, payload);
  }

  remove(code: string): Observable<any> {
    return this.delete<any>(this.endpoint, code);
  }
}
