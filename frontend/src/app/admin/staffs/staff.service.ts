import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core'; // Thêm inject vào đây
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class StaffService {
  private http = inject(HttpClient);
  
  // URL này phải khớp với @Controller('/admin/staffs') bên NestJS
  // Và đừng quên prefix 'api' nếu bạn có đặt ở main.ts của Backend
  private readonly API_URL = 'http://localhost:3000/api/admin/staffs';

  getAllStaffs(): Observable<any[]> {
    return this.http.get<any[]>(this.API_URL);
  }
}