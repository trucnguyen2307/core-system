import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  importProvidersFrom,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';

import { routes } from './app.routes';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { transformInterceptor } from './core/interceptors/transform.interceptor';

import { authInterceptor } from '@core/interceptors/auth.interceptor';
import {
  heroTrophy,
  heroInbox,
  heroGlobeAlt,
  heroDevicePhoneMobile,
  heroCursorArrowRays,
  heroFire,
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
  heroLockOpen,
  heroNoSymbol,
  heroChevronDown,
  heroArrowDownTray,
  heroCog6Tooth,
  heroPlusCircle,
  heroArrowRightOnRectangle,
  heroUser,
  heroArchiveBox,
  heroListBullet,
  heroArrowPath,
  heroCheck,
  heroXMark,
  heroTruck,
  heroUserPlus,
  heroPaperAirplane,
  heroCheckBadge,
  heroClipboardDocumentCheck,
  heroChatBubbleLeftRight,
  heroArrowUturnLeft,
  heroInboxArrowDown,
  heroHome,
  heroXCircle,
} from '@ng-icons/heroicons/outline';
import { SocketIoModule } from 'ngx-socket-io';
import { socketConfig } from '@core/socket/socket.config';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideClientHydration(withEventReplay()),
    provideAnimations(),

    provideIcons({
      heroTrophy,
      heroInbox,
      heroGlobeAlt,
      heroDevicePhoneMobile,
      heroCursorArrowRays,
      heroFire,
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
      heroLockOpen,
      heroNoSymbol,
      heroChevronDown,
      heroArrowDownTray,
      heroCog6Tooth,
      heroPlusCircle,
      heroArrowRightOnRectangle,
      heroUser,
      heroArchiveBox,
      heroListBullet,
      heroArrowPath,
      heroCheck,
      heroXMark,
      heroTruck,
      heroUserPlus,
      heroPaperAirplane,
      heroCheckBadge,
      heroClipboardDocumentCheck,
      heroChatBubbleLeftRight,
      heroArrowUturnLeft,
      heroInboxArrowDown,
      heroHome,
      heroXCircle,
    }),

    provideCharts(withDefaultRegisterables()),

    provideHttpClient(
      withFetch(),
      withInterceptors([errorInterceptor, transformInterceptor, authInterceptor]),
    ),

    importProvidersFrom(SocketIoModule.forRoot(socketConfig)),
  ],
};
