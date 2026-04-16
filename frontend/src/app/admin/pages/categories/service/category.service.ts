import { Injectable } from '@angular/core';
import { BaseService } from 'src/app/core/services/base.service';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { Category } from '../model/category.model';
import { CreateCategoryPayload, UpdateCategoryPayload } from '../model/category.dto';

@Injectable({ providedIn: 'root' })
export class CategoryService extends BaseService {
  private readonly endpoint = '/admin/categories';

  paginate(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<Category>> {
    const finalParams = {
      ...params,
      orderBy: JSON.stringify([{ sort: 'ASC' }, { id: 'DESC' }]),
    };

    return this.getPaginated<Category>(this.endpoint, finalParams);
  }

  getById(id: number): Observable<Category> {
    return this.getOne<Category>(this.endpoint, id);
  }

  add(payload: CreateCategoryPayload): Observable<Category> {
    return this.create<Category>(this.endpoint, payload);
  }

  edit(id: number, payload: UpdateCategoryPayload): Observable<Category> {
    return this.update<Category>(this.endpoint, id, payload);
  }

  remove(id: number): Observable<{ id: string; softDeleted?: boolean; hardDeleted?: boolean }> {
    return this.delete<{ id: string; softDeleted?: boolean; hardDeleted?: boolean }>(
      this.endpoint,
      id,
    );
  }

  sort(id: string | number, sort: number) {
    return this.updateSort<Category>(this.endpoint, id, sort);
  }
}
