import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private http = inject(HttpClient);

  private baseUrl = environment.apiUrl;

  fetchMyOrderById(id: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/orders/${id}`);
  }

  createRefund(formData: FormData): Observable<any> {
    return this.http.post(`${this.baseUrl}/create-order-refunds`, formData);
  }

  createBulkRefund(formData: FormData): Observable<any> {
    return this.http.post(`${this.baseUrl}/create-order-refunds/bulk`, formData);
  }
}
