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
  permissions?: string[];
  modules?: string[];
  fullName?: string;
  avatar?: string;
  phone?: string;
  address?: string;
  status?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);
  private baseUrl = environment.apiUrl;
  private socketService = inject(SocketService);

  currentUser = signal<UserPayload | null>(this.getStoredUser());
  userPermissions = computed(() => this.currentUser()?.permissions || []);
  userModules = computed(() => this.currentUser()?.modules || []);
  isClientUser = computed(() => this.currentUser()?.type === 'USER');

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  private get storageKey(): string {
    if (!this.isBrowser()) return 'client_user_data';
    return window.location.pathname.startsWith('/admin') ? 'admin_user_data' : 'client_user_data';
  }

  private getStoredUser(): UserPayload | null {
    if (this.isBrowser()) {
      try {
        return JSON.parse(localStorage.getItem(this.storageKey) || 'null');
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
    if (this.isBrowser()) localStorage.setItem(this.storageKey, JSON.stringify(user));
  }

  clearUser() {
    this.currentUser.set(null);
    if (this.isBrowser()) localStorage.removeItem(this.storageKey);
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
    return this.http.post<any>(`${this.baseUrl}${endpoint}`, {}, { withCredentials: true });
  }

  // Merge fresh profile data with the existing signal to preserve JWT-only fields (e.g. type, permissions)
  getMe(endpoint: string) {
    return this.http.get<any>(`${this.baseUrl}${endpoint}`, { withCredentials: true }).pipe(
      tap((res) => {
        const fresh = this.extractUserData(res);
        if (fresh) {
          this.saveUser({ ...this.currentUser(), ...fresh } as UserPayload);
        }
      }),
    );
  }

  register(endpoint: string, payload: any) {
    return this.http.post<any>(`${this.baseUrl}${endpoint}`, payload, { withCredentials: true });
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

  resetPassword(payload: { token: string; email: string; password: string }) {
    return this.http.post<any>(`${this.baseUrl}/auth/reset-password`, payload);
  }

  fetchClientProfile() {
    return this.getMe('/auth/profile');
  }

  fetchMyOrders(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/orders/my-orders`, { withCredentials: true });
  }

  fetchMyOrderById(id: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/orders/my-orders/${id}`, { withCredentials: true });
  }

  updateAvatar(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('avatar', file);
    return this.http
      .post<any>(`${this.baseUrl}/auth/update-avatar`, formData, { withCredentials: true })
      .pipe(
        tap((res) => {
          const userData = this.extractUserData(res);
          if (userData) this.saveUser({ ...this.currentUser(), ...userData } as UserPayload);
        }),
      );
  }

  updateProfile(data: any): Observable<any> {
    return this.http
      .patch<any>(`${this.baseUrl}/auth/update-profile`, data, { withCredentials: true })
      .pipe(
        tap((res) => {
          const userData = this.extractUserData(res);
          if (userData) this.saveUser({ ...this.currentUser(), ...userData } as UserPayload);
        }),
      );
  }

  updateAdminProfile(data: any): Observable<any> {
    const { avatar, ...rest } = data;
    let body: FormData | object;

    if (avatar instanceof File) {
      const fd = new FormData();
      fd.append('avatar', avatar);
      Object.entries(rest).forEach(([k, v]) => {
        if (v != null && v !== '') fd.append(k, String(v));
      });
      body = fd;
    } else {
      body = rest;
    }

    return this.http
      .patch<any>(`${this.baseUrl}/admin/auth/profile`, body, { withCredentials: true })
      .pipe(
        tap((res) => {
          const userData = this.extractUserData(res);
          if (userData) this.saveUser({ ...this.currentUser(), ...userData } as UserPayload);
        }),
      );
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
}
