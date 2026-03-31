import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideHttpClient, withInterceptors, withFetch } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideToastr } from 'ngx-toastr';
import { provideIcons } from '@ng-icons/core';
import { routes } from './app.routes';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { transformInterceptor } from './core/interceptors/transform.interceptor';
import {
  heroChartBar,
  heroUsers,
  heroLockClosed,
  heroUserCircle,
  heroArrowLeftOnRectangle,
  heroBell,
  heroMagnifyingGlass,
  heroShieldCheck,
  heroPlus,
  heroPencilSquare,
  heroTrash,
  heroChevronLeft,
  heroChevronRight,
  heroAdjustmentsHorizontal,
  heroBars3BottomLeft,
  heroBars3BottomRight,
  heroCubeTransparent,
} from '@ng-icons/heroicons/outline';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideClientHydration(withEventReplay()),
    provideAnimationsAsync(),

    provideToastr({
      timeOut: 3000,
      positionClass: 'toast-top-center',
      preventDuplicates: true,
      closeButton: true,
      progressBar: true,
    }),

    provideIcons({
      heroChartBar,
      heroUsers,
      heroLockClosed,
      heroUserCircle,
      heroArrowLeftOnRectangle,
      heroBell,
      heroMagnifyingGlass,
      heroShieldCheck,
      heroPlus,
      heroPencilSquare,
      heroTrash,
      heroChevronLeft,
      heroChevronRight,
      heroAdjustmentsHorizontal,
      heroBars3BottomLeft,
      heroBars3BottomRight,
      heroCubeTransparent,
    }),

    provideCharts(withDefaultRegisterables()),

    provideHttpClient(withFetch(), withInterceptors([errorInterceptor, transformInterceptor])),
  ],
};
