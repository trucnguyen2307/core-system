import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { BaseService } from 'src/app/core/services/base.service';
import { Blog } from '@client/model/blog.model';

@Injectable({ providedIn: 'root' })
export class ClientBlogService extends BaseService {
  private readonly endpoint = '/client/blogs';

  paginate(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<Blog>> {
    const finalParams = {
      ...params,
      orderBy: params?.['orderBy'] ?? JSON.stringify([{ sort: 'ASC' }, { createdAt: 'DESC' }]),
    };

    return this.getPaginated<Blog>(this.endpoint, finalParams);
  }
}
