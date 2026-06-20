import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection, APP_INITIALIZER } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideRouterStore } from '@ngrx/router-store';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { HttpClient } from '@angular/common/http';
import { importProvidersFrom } from '@angular/core';
import { initializeAuth } from './core/initializers/auth.initializer';

import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';

// NgRx
import { authReducer } from './features/auth/store/auth.reducer';
import { dashboardReducer } from './features/dashboard/store/dashboard.reducer';
import { sensorsReducer } from './features/sensors/store/sensors.reducer';
import { alertsReducer } from './features/alerts/store/alerts.reducer';

import { AuthEffects } from './features/auth/store/auth.effects';
import { DashboardEffects } from './features/dashboard/store/dashboard.effects';
import { SensorsEffects } from './features/sensors/store/sensors.effects';
import { AlertsEffects } from './features/alerts/store/alerts.effects';

// TranslateLoader factory
export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(
      withInterceptors([authInterceptor, errorInterceptor])
    ),
    provideAnimations(),
    provideStore({
      auth: authReducer,
      dashboard: dashboardReducer,
      sensors: sensorsReducer,
      alerts: alertsReducer
    }),
    provideEffects([
      AuthEffects,
      DashboardEffects,
      SensorsEffects,
      AlertsEffects
    ]),
    provideRouterStore(),
    provideStoreDevtools({
      maxAge: 25,
      logOnly: false
    }),
    // Initialize auth state from localStorage before app starts
    {
      provide: APP_INITIALIZER,
      useFactory: initializeAuth,
      multi: true
    },
    importProvidersFrom(
      TranslateModule.forRoot({
        defaultLanguage: 'fr',
        loader: {
          provide: TranslateLoader,
          useFactory: HttpLoaderFactory,
          deps: [HttpClient]
        }
      })
    )
  ]
};
