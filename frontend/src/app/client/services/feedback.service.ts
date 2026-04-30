import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { BaseService } from 'src/app/core/services/base.service';

export interface ClientFeedback {
  id: number;
  rating: number;
  comment?: string;
  images?: string[];
  user?: {
    id: string;
    fullName?: string;
    avatar?: string;
  };
  product?: {
    id: number;
    name?: string;
  };
}

export interface CreateFeedbackPayload {
  product_id: number;
  rating: number;
  comment?: string;
  images?: string[];
}

@Injectable({ providedIn: 'root' })
export class ClientFeedbackService extends BaseService {
  private readonly endpoint = '/client/feedbacks';

  paginate(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<ClientFeedback>> {
    const finalParams = {
      ...params,
      orderBy: JSON.stringify([{ id: 'DESC' }]),
    };

    return this.getPaginated<ClientFeedback>(this.endpoint, finalParams);
  }

  createReview(payload: CreateFeedbackPayload): Observable<ClientFeedback> {
    return this.create<ClientFeedback>(this.endpoint, payload);
  }
}
