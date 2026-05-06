import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { BaseService } from 'src/app/core/services/base.service';
import { ProductImage } from '../model/product.model';

@Injectable({ providedIn: 'root' })
export class ProductImageService extends BaseService {
  private readonly endpoint = '/admin/product-images';

  paginate(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<ProductImage>> {
    const finalParams = {
      ...params,
      orderBy: JSON.stringify([{ sort: 'ASC' }, { id: 'DESC' }]),
    };

    return this.getPaginated<ProductImage>(this.endpoint, finalParams);
  }

  add(payload: FormData | { product_id: number; image_url: string }): Observable<ProductImage> {
    return this.create<ProductImage>(this.endpoint, payload);
  }

  remove(id: number): Observable<{ id: string; softDeleted?: boolean; hardDeleted?: boolean }> {
    return this.delete<{ id: string; softDeleted?: boolean; hardDeleted?: boolean }>(
      this.endpoint,
      id,
    );
  }
}
