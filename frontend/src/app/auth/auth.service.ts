import { Injectable, inject, signal, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { isPlatformBrowser } from '@angular/common'; // Thêm cái này

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID); // Tiêm ID nền tảng vào
  
  private readonly api = 'http://localhost:3000/api/admin/auth';
  currentUser = signal<any>(null);

  // Hàm bổ trợ để kiểm tra xem có đang ở trình duyệt không
  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  saveTokens(accessToken: string, refreshToken: string) {
    if (this.isBrowser()) {
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
    }
  }

  getAccessToken() {
    if (this.isBrowser()) {
      return localStorage.getItem('accessToken');
    }
    return null;
  }

  isLoggedIn(): boolean {
    return !!this.getAccessToken();
  }

  logout() {
    if (this.isBrowser()) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    }
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  login(email: string, password: string) {
    return this.http.post(`${this.api}/login`, { email, password }).pipe(
      tap((res: any) => {
        this.saveTokens(res.accessToken, res.refreshToken);
        this.currentUser.set(res.user);
      })
    );
  }
}