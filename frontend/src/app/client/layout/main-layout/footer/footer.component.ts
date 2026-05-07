import { Component, inject, PLATFORM_ID, Inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '@/auth/auth.service';
import { InstagramComponent } from '@client/components/instagram/instagram.component';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterLink, InstagramComponent],
  templateUrl: './footer.component.html',
})
export class FooterComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private platformId = inject(PLATFORM_ID);

  constructor() {
    // Auto scroll to top on route change
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd)
    ).subscribe(() => {
      if (isPlatformBrowser(this.platformId)) {
        window.scrollTo({ top: 100, behavior: 'smooth' });
      }
    });
  }

  // Check authentication status
  isLoggedIn(): boolean {
    return !!this.authService.currentUser();
  }

  // Handle logout process
  logout(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.authService.logout('/auth/logout', '/login').subscribe({
        next: () => {
          this.router.navigate(['/login']);
          this.cdr.detectChanges();
        },
        error: () => {
          this.router.navigate(['/login']);
          this.cdr.detectChanges();
        }
      });
    }
  }
}
