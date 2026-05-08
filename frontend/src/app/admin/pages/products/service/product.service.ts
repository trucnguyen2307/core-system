import { Injectable } from '@angular/core';
import { BaseService } from 'src/app/core/services/base.service';
import { Observable } from 'rxjs';
import { Product } from '../model/product.model';
import { PaginatedResponse } from '@models/pagination-model';
import { CreateProductPayload, UpdateProductPayload } from '../model/product.dto';

@Injectable({ providedIn: 'root' })
export class ProductService extends BaseService {
  private readonly endpoint = '/admin/products';

  paginate(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<Product>> {
    const finalParams = {
      ...params,
      orderBy: JSON.stringify([{ sort: 'ASC' }, { id: 'DESC' }]),
    };

    return this.getPaginated<Product>(this.endpoint, finalParams);
  }

  getById(id: number): Observable<Product> {
    return this.getOne<Product>(this.endpoint, id);
  }

  add(payload: CreateProductPayload): Observable<Product> {
    return this.create<Product>(this.endpoint, payload);
  }

  edit(id: number, payload: UpdateProductPayload): Observable<Product> {
    return this.update<Product>(this.endpoint, id, payload);
  }

  remove(id: number): Observable<{ id: string; softDeleted?: boolean; hardDeleted?: boolean }> {
    return this.delete<{ id: string; softDeleted?: boolean; hardDeleted?: boolean }>(
      this.endpoint,
      id,
    );
  }

  sort(id: string | number, sort: number) {
    return this.updateSort<Product>(this.endpoint, id, sort);
  }

  generateCode(categoryId: number) {
    return this.getOne<Product>(this.endpoint + '/generate-code', categoryId);
  }

  exportExcel(): Observable<void> {
    return this.downloadBlob(`${this.endpoint}/export`, 'products.xlsx');
  }
}
