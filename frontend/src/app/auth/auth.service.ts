import { Injectable, inject, signal, PLATFORM_ID, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { environment } from 'src/environments/environment';

export interface UserPayload {
  id: string;
  email: string;
  name: string;
  role?: { id: number; name: string };
  permissions?: { code: string }[];
  modules?: string[];
  fullName?: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);
  private baseUrl = environment.apiUrl;

  currentUser = signal<UserPayload | null>(this.getStoredUser());

  userPermissions = computed(() => this.currentUser()?.permissions?.map((p) => p.code) || []);
  userModules = computed(() => this.currentUser()?.modules || []);

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  private getStoredUser(): UserPayload | null {
    if (this.isBrowser()) {
      const user = localStorage.getItem('user_data');
      return user ? JSON.parse(user) : null;
    }
    return null;
  }

  login(endpoint: string, payload: any, redirectUrl: string) {
    return this.http
      .post<any>(`${this.baseUrl}${endpoint}`, payload, { withCredentials: true })
      .pipe(
        tap((res: any) => {
          const userData = res.data?.user || res.user || res;
          this.saveUser(userData);
          this.router.navigate([redirectUrl]);
        }),
      );
  }

  logout(endpoint: string, redirectUrl: string) {
    return this.http.post(`${this.baseUrl}${endpoint}`, {}, { withCredentials: true }).pipe(
      tap(() => {
        this.clearUser();
        this.router.navigate([redirectUrl]);
      }),
    );
  }

  refreshToken(endpoint: string) {
    return this.http.post(`${this.baseUrl}${endpoint}`, {}, { withCredentials: true }).pipe(
      tap((res: any) => {
        const userData = res.data?.user || res.user || res;
        if (userData) {
          this.saveUser(userData);
        }
      }),
    );
  }

  getMe(endpoint: string) {
    return this.http.get(`${this.baseUrl}${endpoint}`, { withCredentials: true }).pipe(
      tap((res: any) => {
        const userData = res.data?.user || res.user || res;
        this.saveUser(userData);
      }),
    );
  }

  private saveUser(user: UserPayload) {
    this.currentUser.set(user);
    if (this.isBrowser()) {
      localStorage.setItem('user_data', JSON.stringify(user));
    }
  }

  private clearUser() {
    this.currentUser.set(null);
    if (this.isBrowser()) {
      localStorage.removeItem('user_data');
    }
  }

  hasPermission(code: string): boolean {
    return this.userPermissions().includes(code);
  }

  hasModule(moduleName: string): boolean {
    return this.userModules().includes(moduleName);
  }
}
