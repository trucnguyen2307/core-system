import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';

export const clientGuestGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  // Check if running in browser environment
  if (isPlatformBrowser(platformId)) {
    const clientData = localStorage.getItem('client_user_data');

    if (clientData !== null && clientData !== 'null') {
      try {
        const user = JSON.parse(clientData);
        if (user) {
          router.navigate(['/']);
          return false;
        }
      } catch (e) {
        // Silently fail if JSON is invalid and allow access to login
        return true;
      }
    }
  }

  // Always allow access on Server or if no valid data found in Browser
  return true;
};
