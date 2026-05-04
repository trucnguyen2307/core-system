import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { BaseService } from 'src/app/core/services/base.service';
import { Blog } from '../model/blog.model';
import { CreateBlogPayload, UpdateBlogPayload } from '../model/blog.dto';

@Injectable({ providedIn: 'root' })
export class BlogService extends BaseService {
  private readonly endpoint = '/admin/blogs';

  paginate(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<Blog>> {
    const finalParams = {
      ...params,
      orderBy: JSON.stringify([{ sort: 'ASC' }, { id: 'DESC' }]),
    };

    return this.getPaginated<Blog>(this.endpoint, finalParams);
  }

  getById(id: number): Observable<Blog> {
    return this.getOne<Blog>(this.endpoint, id);
  }

  add(payload: CreateBlogPayload): Observable<Blog> {
    return this.create<Blog>(this.endpoint, payload);
  }

  edit(id: number, payload: UpdateBlogPayload): Observable<Blog> {
    return this.update<Blog>(this.endpoint, id, payload);
  }

  remove(id: number): Observable<{ id: string; softDeleted?: boolean; hardDeleted?: boolean }> {
    return this.delete<{ id: string; softDeleted?: boolean; hardDeleted?: boolean }>(
      this.endpoint,
      id,
    );
  }

  sort(id: string | number, sort: number): Observable<Blog> {
    return this.updateSort<Blog>(this.endpoint, id, sort);
  }
}
