import { HttpClient, HttpParams } from '@angular/common/http';
import { inject } from '@angular/core';
import { ApiResponse } from '@models/api-model';
import { Observable, map } from 'rxjs';
import { environment } from 'src/environments/environment';

export abstract class BaseService {
  protected http = inject(HttpClient);
  protected readonly baseUrl = environment.apiUrl;

  /**
   * [READ ALL] - Lấy danh sách kèm theo filter/pagination tùy chọn
   */
  protected getMany<T>(endpoint: string, params?: any): Observable<T[]> {
    const httpParams = new HttpParams({ fromObject: params });
    return this.http
      .get<ApiResponse<T[]>>(`${this.baseUrl}${endpoint}`, { params: httpParams })
      .pipe(map((res) => res.data));
  }

  /**
   * [READ ONE] - Lấy chi tiết theo ID
   */
  protected getOne<T>(endpoint: string, id: string | number): Observable<T> {
    return this.http
      .get<ApiResponse<T>>(`${this.baseUrl}${endpoint}/${id}`)
      .pipe(map((res) => res.data));
  }

  /**
   * [CREATE] - Thêm mới bản ghi
   */
  protected create<T>(endpoint: string, payload: any): Observable<T> {
    return this.http
      .post<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, payload)
      .pipe(map((res) => res.data));
  }

  /**
   * [UPDATE] - Cập nhật toàn bộ bản ghi (PUT)
   */
  protected update<T>(endpoint: string, id: string | number, payload: any): Observable<T> {
    return this.http
      .put<ApiResponse<T>>(`${this.baseUrl}${endpoint}/${id}`, payload)
      .pipe(map((res) => res.data));
  }

  /**
   * [PATCH] - Cập nhật một phần (ví dụ: chỉ cập nhật trạng thái)
   */
  protected patch<T>(endpoint: string, id: string | number, payload: any): Observable<T> {
    return this.http
      .patch<ApiResponse<T>>(`${this.baseUrl}${endpoint}/${id}`, payload)
      .pipe(map((res) => res.data));
  }

  /**
   * [DELETE] - Xóa bản ghi
   */
  protected delete<T>(endpoint: string, id: string | number): Observable<T> {
    return this.http
      .delete<ApiResponse<T>>(`${this.baseUrl}${endpoint}/${id}`)
      .pipe(map((res) => res.data));
  }
}
