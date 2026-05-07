import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BaseService } from 'src/app/core/services/base.service';
import { PaginatedResponse } from '@models/pagination-model';
import {
  CreateFeedbackPayload,
  ReplyFeedbackPayload,
  UpdateFeedbackPayload,
} from '../model/feedback.dto';
import { Feedback } from '../model/feedback.model';

@Injectable({ providedIn: 'root' })
export class AdminFeedbackService extends BaseService {
  private readonly endpoint = '/admin/feedbacks';

  paginate(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<Feedback>> {
    const finalParams = {
      ...params,
      orderBy: JSON.stringify([{ id: 'DESC' }]),
    };

    return this.getPaginated<Feedback>(this.endpoint, finalParams);
  }

  getById(id: number): Observable<Feedback> {
    return this.getOne<Feedback>(this.endpoint, id);
  }

  add(payload: CreateFeedbackPayload): Observable<Feedback> {
    return this.create<Feedback>(this.endpoint, payload);
  }

  edit(id: number, payload: UpdateFeedbackPayload): Observable<Feedback> {
    return this.update<Feedback>(this.endpoint, id, payload);
  }

  reply(id: number, payload: ReplyFeedbackPayload): Observable<Feedback> {
    return this.http.post<Feedback>(`${this.baseUrl}${this.endpoint}/${id}/reply`, payload, {
      withCredentials: true,
    });
  }

  remove(id: number): Observable<{ id: number; softDeleted?: boolean; hardDeleted?: boolean }> {
    return this.delete<{ id: number; softDeleted?: boolean; hardDeleted?: boolean }>(
      this.endpoint,
      id,
    );
  }

  sort(id: string | number, sort: number): Observable<Feedback> {
    return this.updateSort<Feedback>(this.endpoint, id, sort);
  }
}
