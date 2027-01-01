import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { conCredenciales } from './core/interceptors/con-credenciales';
import { detectarMantenimiento } from './core/interceptors/detectar-mantenimiento';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([conCredenciales, detectarMantenimiento])),
  ],
};
