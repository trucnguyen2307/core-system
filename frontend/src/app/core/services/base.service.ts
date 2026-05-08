import { HttpClient, HttpParams } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { PaginatedResponse } from '@models/pagination-model';

export abstract class BaseService {
  protected http = inject(HttpClient);
  protected readonly baseUrl = environment.apiUrl;

  /**
   * [READ ALL] - Lấy danh sách kèm theo filter/pagination tùy chọn
   */
  protected getMany<T>(endpoint: string, params?: any): Observable<T[]> {
    const httpParams = new HttpParams({ fromObject: params ?? {} });
    return this.http.get<T[]>(`${this.baseUrl}${endpoint}`, { params: httpParams });
  }

  /**
   * [READ PAGINATED] - Lấy danh sách theo chuẩn paginate { data, meta }
   */
  protected getPaginated<T>(endpoint: string, params?: any): Observable<PaginatedResponse<T>> {
    const cleanParams = Object.keys(params || {})
      .filter((key) => params[key] !== '' && params[key] !== null && params[key] !== undefined)
      .reduce((acc, key) => ({ ...acc, [key]: params[key] }), {});

    const httpParams = new HttpParams({ fromObject: cleanParams });
    return this.http.get<PaginatedResponse<T>>(`${this.baseUrl}${endpoint}`, {
      params: httpParams,
    });
  }

  /**
   * [READ ONE] - Lấy chi tiết theo ID
   */
  protected getOne<T>(endpoint: string, id: string | number): Observable<T> {
    return this.http.get<T>(`${this.baseUrl}${endpoint}/${id}`);
  }

  /**
   * [CREATE] - Thêm mới bản ghi
   */
  protected create<T>(endpoint: string, payload: any): Observable<T> {
    return this.http.post<T>(`${this.baseUrl}${endpoint}`, payload);
  }

  /**
   * [UPDATE] - Cập nhật toàn bộ bản ghi (PUT)
   */
  protected update<T>(endpoint: string, id: string | number, payload: any): Observable<T> {
    return this.http.put<T>(`${this.baseUrl}${endpoint}/${id}`, payload);
  }

  /**
   * [PATCH] - Cập nhật một phần (ví dụ: chỉ cập nhật trạng thái)
   */
  protected patch<T>(endpoint: string, id: string | number, payload: any): Observable<T> {
    return this.http.patch<T>(`${this.baseUrl}${endpoint}/${id}`, payload);
  }

  /**
   * [DELETE] - Xóa bản ghi
   */
  protected delete<T>(endpoint: string, id: string | number): Observable<T> {
    return this.http.delete<T>(`${this.baseUrl}${endpoint}/${id}`);
  }

  /**
   * [PATCH] - Update sort
   */
  protected updateSort<T>(endpoint: string, id: string | number, sort: number): Observable<T> {
    return this.patch<T>(`${endpoint}/sort`, id, { sort });
  }

  /**
   * [DOWNLOAD] - Tải file từ endpoint, tự trigger browser download
   */
  protected downloadBlob(endpoint: string, filename: string): Observable<void> {
    return this.http
      .get(`${this.baseUrl}${endpoint}`, { responseType: 'blob' })
      .pipe(
        tap((blob) => {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          a.click();
          URL.revokeObjectURL(url);
        }),
        map(() => void 0),
      );
  }
}
