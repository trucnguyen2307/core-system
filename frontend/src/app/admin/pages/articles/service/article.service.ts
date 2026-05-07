import { Injectable } from '@angular/core';
import { BaseService } from 'src/app/core/services/base.service';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { Article } from '../model/article.model';
import { CreateArticlePayload, UpdateArticlePayload } from '../model/article.dto';

@Injectable({ providedIn: 'root' })
export class ArticleService extends BaseService {
  private readonly endpoint = '/admin/articles';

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

  add(payload: CreateArticlePayload): Observable<Article> {
    return this.create<Article>(this.endpoint, payload);
  }

  edit(id: number, payload: UpdateArticlePayload): Observable<Article> {
    return this.update<Article>(this.endpoint, id, payload);
  }

  remove(id: number): Observable<{ id: string; softDeleted?: boolean; hardDeleted?: boolean }> {
    return this.delete<{ id: string; softDeleted?: boolean; hardDeleted?: boolean }>(
      this.endpoint,
      id,
    );
  }

  sort(id: string | number, sort: number): Observable<Article> {
    return this.updateSort<Article>(this.endpoint, id, sort);
  }
}
