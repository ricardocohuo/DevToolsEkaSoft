import {
  ApplicationConfig,
  LOCALE_ID,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';

import { routes } from './app.routes';
import { STORAGE_ADAPTER } from './core/storage/storage.adapter';
import { LocalStorageAdapter } from './core/storage/local-storage.adapter';
import { SeedService } from './core/services/seed.service';
import { configurarDevExtreme } from './core/config/devextreme.config';

registerLocaleData(localeEs);
configurarDevExtreme();

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'enabled' })),
    { provide: STORAGE_ADAPTER, useClass: LocalStorageAdapter },
    { provide: LOCALE_ID, useValue: 'es' },
    // Siembra los datos de ejemplo en el primer arranque.
    provideAppInitializer(() => {
      inject(SeedService).sembrarSiVacio();
    }),
  ],
};
