import { Injectable, inject, signal, PLATFORM_ID, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, finalize } from 'rxjs';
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

  /** Check if the current environment is a browser */
  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  /** Determine storage key based on existing data in localStorage or current URL path */
  private get storageKey(): string {
    if (!this.isBrowser()) return 'client_user_data';

    if (localStorage.getItem('admin_user_data')) return 'admin_user_data';
    if (localStorage.getItem('staff_user_data')) return 'staff_user_data';

    const path = window.location.pathname;
    if (path.startsWith('/admin')) return 'admin_user_data';
    if (path.startsWith('/staff')) return 'staff_user_data';

    return 'client_user_data';
  }

  /** Retrieve and parse user data by scanning all possible storage keys */
  private getStoredUser(): UserPayload | null {
    if (!this.isBrowser()) return null;

    const keys = ['admin_user_data', 'staff_user_data', 'client_user_data'];
    for (const key of keys) {
      const data = localStorage.getItem(key);
      if (data) {
        try {
          const parsed = JSON.parse(data);
          if (parsed) return parsed;
        } catch {
          continue;
        }
      }
    }
    return null;
  }

  /** Normalize user data extraction from API response */
  private extractUserData(res: any): UserPayload {
    return res?.data?.user || res?.user || res;
  }

  /** Save user data to a specific key based on type while clearing other session data */
  saveUser(user: UserPayload) {
    if (!user) return;

    this.currentUser.set(user);

    if (this.isBrowser()) {
      localStorage.removeItem('admin_user_data');
      localStorage.removeItem('staff_user_data');
      localStorage.removeItem('client_user_data');

      const type = user.type?.toUpperCase();
      let targetKey = 'client_user_data';

      if (type === 'ADMIN') targetKey = 'admin_user_data';
      else if (type === 'STAFF') targetKey = 'staff_user_data';

      localStorage.setItem(targetKey, JSON.stringify(user));
    }
  }

  /** Clean up all user-related data from signals and localStorage */
  clearUser() {
    this.currentUser.set(null);

    if (this.isBrowser()) {
      localStorage.removeItem('admin_user_data');
      localStorage.removeItem('staff_user_data');
      localStorage.removeItem('client_user_data');
    }
  }

  /** Direct the user to the appropriate login page based on current URL path */
  redirectToLogin() {
    const path = this.router.url;

    if (path.startsWith('/admin')) {
      this.router.navigate(['/admin/login']);
    } else if (path.startsWith('/staff')) {
      this.router.navigate(['/staff/login']);
    } else {
      this.router.navigate(['/login']);
    }
  }

  /** Authenticate user, persist data, and initiate socket connection */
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

  /** Terminate session, disconnect sockets, and navigate to the correct login portal */
  logout(endpoint: string, redirectUrl?: string) {
    let finalRedirect = '/login';

    if (this.isBrowser()) {
      if (localStorage.getItem('admin_user_data')) {
        finalRedirect = '/admin/login';
      } else if (localStorage.getItem('staff_user_data')) {
        finalRedirect = '/staff/login';
      }
    }

    const logoutRequest = this.http
      .post(`${this.baseUrl}${endpoint}`, {}, { withCredentials: true })
      .pipe(
        finalize(() => {
          this.socketService.disconnect();
          this.clearUser();

          const redirectPath = redirectUrl || finalRedirect;

          window.location.href = redirectPath;
        }),
      );

    logoutRequest.subscribe({
      next: () => {},
      error: () => {},
    });

    return logoutRequest;
  }
  /** Request a token refresh from the server */
  refreshToken(endpoint: string) {
    return this.http.post<any>(`${this.baseUrl}${endpoint}`, {}, { withCredentials: true });
  }

  /** Update current user state with fresh data from the server */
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

  /** Handle user registration process */
  register(endpoint: string, payload: any) {
    return this.http.post<any>(`${this.baseUrl}${endpoint}`, payload, { withCredentials: true });
  }

  /** Verify account via OTP */
  verifyOtp(email: string, otp: string) {
    return this.http.post<any>(`${this.baseUrl}/auth/verify-otp`, { email, otp });
  }

  /** Request a new OTP code */
  resendOtp(email: string) {
    return this.http.post<any>(`${this.baseUrl}/auth/resend-otp`, { email });
  }

  /** Shared helper for authentication-related POST requests */
  post(endpoint: string, body: any) {
    return this.http.post<any>(`${this.baseUrl}/auth${endpoint}`, body);
  }

  /** Reset user password with token verification */
  resetPassword(payload: { token: string; email: string; password: string }) {
    return this.http.post<any>(`${this.baseUrl}/auth/reset-password`, payload);
  }

  /** Fetch the main client profile */
  fetchClientProfile() {
    return this.getMe('/auth/profile');
  }

  /** Get orders list for current user */
  fetchMyOrders(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/orders/my-orders`, { withCredentials: true });
  }

  /** Get specific order details */
  fetchMyOrderById(id: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/orders/my-orders/${id}`, { withCredentials: true });
  }

  /** Update user profile picture */
  updateAvatar(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('avatar', file);

    return this.http
      .post<any>(`${this.baseUrl}/auth/update-avatar`, formData, { withCredentials: true })
      .pipe(
        tap((res) => {
          const userData = this.extractUserData(res);

          if (userData) {
            this.saveUser({ ...this.currentUser(), ...userData } as UserPayload);
          }
        }),
      );
  }

  /** Update basic profile details for standard users */
  updateProfile(data: any): Observable<any> {
    return this.http
      .patch<any>(`${this.baseUrl}/auth/update-profile`, data, { withCredentials: true })
      .pipe(
        tap((res) => {
          const userData = this.extractUserData(res);

          if (userData) {
            this.saveUser({ ...this.currentUser(), ...userData } as UserPayload);
          }
        }),
      );
  }

  /** Update administrative profile with optional file handling */
  updateAdminProfile(data: any): Observable<any> {
    const { avatar, ...rest } = data;
    let body: FormData | object;

    if (avatar instanceof File) {
      const fd = new FormData();

      fd.append('avatar', avatar);

      Object.entries(rest).forEach(([k, v]) => {
        if (v != null && v !== '') {
          fd.append(k, String(v));
        }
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

          if (userData) {
            this.saveUser({ ...this.currentUser(), ...userData } as UserPayload);
          }
        }),
      );
  }

  /** Generate initials from user name for profile UI */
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
