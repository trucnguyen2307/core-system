import { Injectable, inject, signal, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);
  private baseUrl = environment.apiUrl;

  currentUser = signal<any>(null);

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  isLoggedIn(): boolean {
    return !!this.currentUser();
  }

  logout(endpoint: string, redirectUrl: string) {
    return this.http.post(`${this.baseUrl}${endpoint}`, {}, { withCredentials: true }).pipe(
      tap(() => {
        this.currentUser.set(null);
        this.router.navigate([redirectUrl]);
      }),
    );
  }

  login(endpoint: string, payload: { email: string; password: string }, redirectUrl: string) {
    return this.http.post(`${this.baseUrl}${endpoint}`, payload, { withCredentials: true }).pipe(
      tap((res: any) => {
        this.currentUser.set(res.user);
        this.router.navigate([redirectUrl]);
      }),
    );
  }

  refreshToken(endpoint: string) {
    return this.http.post(`${this.baseUrl}${endpoint}`, {}, { withCredentials: true }).pipe(
      tap((res: any) => {
        if (res?.user) {
          this.currentUser.set(res.user);
        }
      }),
    );
  }

  getMe(endpoint: string) {
    return this.http.get(`${this.baseUrl}${endpoint}`, { withCredentials: true }).pipe(
      tap((user: any) => {
        this.currentUser.set(user);
      }),
    );
  }
}
