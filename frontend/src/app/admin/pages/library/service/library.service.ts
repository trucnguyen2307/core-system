import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { BaseService } from '@core/services/base.service';
import { LibraryImage } from '../model/library-image.model';

export interface LibraryResponse extends PaginatedResponse<LibraryImage> {
  folders: string[];
  totalSize: number;
}

@Injectable({ providedIn: 'root' })
export class LibraryService extends BaseService {
  private readonly endpoint = '/admin/library';

  getImages(params?: {
    page?: number;
    limit?: number;
    search?: string;
    folder?: string;
  }): Observable<LibraryResponse> {
    return this.getPaginated<LibraryImage>(this.endpoint, params) as Observable<LibraryResponse>;
  }

  getAllImages(): Observable<LibraryResponse> {
    return this.getImages({ page: 1, limit: 1000 });
  }

  deleteImage(path: string): Observable<{ deleted: boolean }> {
    return this.http.delete<{ deleted: boolean }>(`${this.baseUrl}${this.endpoint}`, {
      params: { path },
    });
  }
}
