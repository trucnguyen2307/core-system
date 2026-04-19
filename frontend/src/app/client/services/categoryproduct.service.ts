import { Injectable } from '@angular/core';
import { BaseService } from 'src/app/core/services/base.service';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { Category } from '@admin/pages/categories/model/category.model';

@Injectable({ providedIn: 'root' })
export class ClientCategoryService extends BaseService {
  private readonly endpoint = '/client/categories';

  paginate(params?: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<Category>> {
    return this.getPaginated<Category>(this.endpoint, params || {});
  }

  getById(id: number): Observable<Category> {
    return this.getOne<Category>(this.endpoint, id);
  }

  getAllCategories(): Observable<Category[]> {
    return this.getMany<Category>(this.endpoint);
  }
}
