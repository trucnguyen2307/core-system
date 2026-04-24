import { Injectable, inject, signal, PLATFORM_ID, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { environment } from 'src/environments/environment';
import { SocketService } from '@core/socket/socket.service';

export interface UserPayload {
  id: string;
  email: string;
  name: string;
  type: string;
  role?: { id: number; name: string };
  permissions?: { code: string }[];
  modules?: string[];
  fullName?: string;
  avatar?: string;
  phone?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);
  private baseUrl = environment.apiUrl;
  private socketService = inject(SocketService);

  currentUser = signal<UserPayload | null>(this.getStoredUser());
  userPermissions = computed(() => this.currentUser()?.permissions?.map((p) => p.code) || []);
  userModules = computed(() => this.currentUser()?.modules || []);

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  private getStoredUser(): UserPayload | null {
    if (this.isBrowser()) {
      const user = localStorage.getItem('user_data');
      try {
        return user ? JSON.parse(user) : null;
      } catch {
        return null;
      }
    }
    return null;
  }

  private extractUserData(res: any): UserPayload {
    return res?.data?.user || res?.user || res;
  }

  saveUser(user: UserPayload) {
    if (!user) return;
    this.currentUser.set(user);
    if (this.isBrowser()) localStorage.setItem('user_data', JSON.stringify(user));
  }

  clearUser() {
    this.currentUser.set(null);
    if (this.isBrowser()) localStorage.removeItem('user_data');
  }

  redirectToLogin() {
    const isAdmin = this.router.url.startsWith('/admin');
    this.router.navigate([isAdmin ? '/admin/login' : '/login']);
  }

  login(endpoint: string, payload: any, redirectUrl: string) {
    return this.http
      .post<any>(`${this.baseUrl}${endpoint}`, payload, { withCredentials: true })
      .pipe(
        tap((res) => {
          this.saveUser(this.extractUserData(res));
          this.socketService.connect();
          this.router.navigate([redirectUrl]);
        }),
      );
  }

  logout(endpoint: string, redirectUrl: string) {
    return this.http.post(`${this.baseUrl}${endpoint}`, {}, { withCredentials: true }).pipe(
      tap(() => {
        this.clearUser();
        this.socketService.disconnect();
        this.router.navigate([redirectUrl]);
      }),
    );
  }

  refreshToken(endpoint: string) {
    return this.http.post<any>(`${this.baseUrl}${endpoint}`, {}, { withCredentials: true }).pipe(
      tap((res) => {
        const userData = this.extractUserData(res);
        if (userData) this.saveUser(userData);
      }),
    );
  }

  getMe(endpoint: string) {
    return this.http
      .get<any>(`${this.baseUrl}${endpoint}`, { withCredentials: true })
      .pipe(tap((res) => this.saveUser(this.extractUserData(res))));
  }

  register(endpoint: string, payload: any) {
    return this.http
      .post<any>(`${this.baseUrl}${endpoint}`, payload, { withCredentials: true })
      .pipe(
        tap(() => {

        })
      );
  }
  verifyOtp(email: string, otp: string) {

    return this.http.post<any>(`${this.baseUrl}/auth/verify-otp`, { email, otp });
  }

  resendOtp(email: string) {
    return this.http.post<any>(`${this.baseUrl}/auth/resend-otp`, { email });
  }


  post(endpoint: string, body: any) {
    return this.http.post<any>(`${this.baseUrl}/auth${endpoint}`, body);
  }
  getInitials(name: string | undefined): string {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }
  resetPassword(payload: { email: string; password: string }) {
    return this.http.post<any>(`${this.baseUrl}/auth/reset-password`, payload);
  }
fetchClientProfile() {
    return this.getMe('/auth/profile');
  }
  logoutClient() {
    return this.logout('/auth/logout', '/login');
  }
  updateAvatar(file: File) {
  const formData = new FormData();
  formData.append('avatar', file);
  return this.http.post<any>(`${this.baseUrl}/auth/update-avatar`, formData, {
    withCredentials: true
  }).pipe(
    tap((res) => {
      const userData = this.extractUserData(res);
      if (userData) this.saveUser(userData);
    })
  );
}

updateProfile(data: any): Observable<any> {

  return this.http.post<any>(`${this.baseUrl}/auth/update-profile`, data, {
    withCredentials: true
  }).pipe(
    tap((res) => {
       const userData = this.extractUserData(res);
      if (userData) {
        this.saveUser(userData);
      }
    })
  );
}
changePasswordRequest(payload: any): Observable<any> {
  return this.http.post<any>(`${this.baseUrl}/auth/request-change-password`, payload, {
    withCredentials: true
  });
}

confirmChangePassword(payload: any): Observable<any> {
  return this.http.post<any>(`${this.baseUrl}/auth/confirm-change-password`, payload, {
    withCredentials: true
  });
}
}
