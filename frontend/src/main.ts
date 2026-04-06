import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

import { provideIcons } from '@ng-icons/core';
import { heroXMark, heroUser, heroEye, heroEyeSlash } from '@ng-icons/heroicons/outline';

bootstrapApplication(App, {
  ...appConfig,
  providers: [
    ...(appConfig.providers || []),

    provideIcons({
      heroXMark,
      heroUser,
      heroEye,
      heroEyeSlash
    })
  ]
}).catch(err => console.error(err));