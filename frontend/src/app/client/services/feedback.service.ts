import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { BaseService } from 'src/app/core/services/base.service';

export interface ClientFeedback {
  id: number;
  rating: number | null;
  comment?: string;
  images?: string[];
  order_item_id?: number;
  user?: {
    id: string;
    fullName?: string;
    avatar?: string;
  };
  staff_id?: string | null;
  staff?: {
    id: string;
    name?: string;
    staffCode?: string;
    avatar?: string;
  } | null;
  product?: {
    id: number;
    name?: string;
  };
  createdAt?: string | Date;
}

export interface CreateFeedbackPayload {
  product_id: number;
  order_item_id?: number;
  rating: number;
  comment?: string;
  images?: File[];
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

  createReview(payload: CreateFeedbackPayload | FormData): Observable<ClientFeedback> {
    return this.create<ClientFeedback>(this.endpoint, payload);
  }
}
