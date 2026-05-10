import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

import { provideIcons } from '@ng-icons/core';
import {
  heroXMark,
  heroUser,
  heroEye,
  heroEyeSlash,
  heroEllipsisHorizontal,
  heroPencil,
  heroTrash,
  heroPlus,
  heroPhoto
} from '@ng-icons/heroicons/outline';

bootstrapApplication(App, {
  ...appConfig,
  providers: [
    ...(appConfig.providers || []),
    provideIcons({
      heroXMark,
      heroUser,
      heroEye,
      heroEyeSlash,
      heroEllipsisHorizontal,
      heroPencil,
      heroTrash,
      heroPlus,
      heroPhoto
    })
  ]
}).catch(err => console.error(err));
