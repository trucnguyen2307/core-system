import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideRouter } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts'; // Đã xóa import dư thừa ở đây
import { provideToastr } from 'ngx-toastr';

import { routes } from './app.routes';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { transformInterceptor } from './core/interceptors/transform.interceptor';

import { authInterceptor } from '@core/interceptors/auth.interceptor';
import {
  heroAdjustmentsHorizontal,
  heroArrowLeftOnRectangle,
  heroArrowTrendingUp,
  heroBars3BottomLeft,
  heroBars3BottomRight,
  heroBell,
  heroChartBar,
  heroChevronLeft,
  heroChevronRight,
  heroCube,
  heroTag,
  heroCubeTransparent,
  heroLockClosed,
  heroMagnifyingGlass,
  heroPencilSquare,
  heroPlus,
  heroShieldCheck,
  heroShoppingCart,
  heroTrash,

  heroUserCircle,
  heroUsers,
} from '@ng-icons/heroicons/outline';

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
      progressBar: false,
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
      heroArrowTrendingUp,
      heroCube,
      heroTag,
      heroShoppingCart,
    }),

    provideCharts(withDefaultRegisterables()),

    provideHttpClient(
      withFetch(),
      withInterceptors([authInterceptor, transformInterceptor, errorInterceptor]),
    ),
  ],
};
