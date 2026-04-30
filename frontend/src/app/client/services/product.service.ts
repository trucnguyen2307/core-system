import { Injectable } from '@angular/core';
import { BaseService } from 'src/app/core/services/base.service';
import { Observable } from 'rxjs';
import { Product } from 'src/app/admin/pages/products/model/product.model';
import { PaginatedResponse } from '@models/pagination-model';

@Injectable({ providedIn: 'root' })
export class ClientProductService extends BaseService {
  private readonly endpoint = '/client/products';
  paginate(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<Product>> {
    return this.getPaginated<Product>(this.endpoint, params);
  }
  getById(id: number): Observable<Product> {
    return this.getOne<Product>(this.endpoint, id);
  }
}
