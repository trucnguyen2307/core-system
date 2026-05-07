import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BaseService } from 'src/app/core/services/base.service';
import { PaginatedResponse } from '@models/pagination-model';
import { Article } from '@admin/pages/articles/model/article.model';

@Injectable({ providedIn: 'root' })
export class ClientArticleService extends BaseService {
  private readonly endpoint = '/client/articles';

  paginate(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<Article>> {
    const finalParams = {
      ...params,
      orderBy: params?.['orderBy'] ?? JSON.stringify([{ sort: 'ASC' }, { createdAt: 'DESC' }]),
    };

    return this.getPaginated<Article>(this.endpoint, finalParams);
  }

  getById(id: number): Observable<Article> {
    return this.getOne<Article>(this.endpoint, id);
  }
}
