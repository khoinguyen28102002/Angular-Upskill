import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { authInterceptor } from './services/auth.interceptor';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';
import { provideStore } from '@ngrx/store';
import { taskReducer } from './store/filter-tasks/filter-tasks.reducer';
import { provideEffects } from '@ngrx/effects';
import { TaskEffects } from './store/filter-tasks/filter-tasks.effect';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideRouter(routes),
    providePrimeNG({
      theme: {
        preset: Aura,
        // options: {
        //   darkModeSelector: false
        // }
      }
    }),
    provideStore({tasks: taskReducer}),
    provideEffects(TaskEffects)
  ]
};
