import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { provideAuth0 } from '@auth0/auth0-angular';
import { authInterceptor } from '../app/core/services/imterceptors/auth.interceptor'; // Ajusta la ruta según tu estructura

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideCharts(withDefaultRegisterables()),
    provideAuth0({
      domain: 'dev-60vlb8vnvk7l8g3q.us.auth0.com',
      clientId: 'IAVeSbj7AsJgCStQqqN49vbKn1jf4yCd',
      authorizationParams: {
        redirect_uri: window.location.origin
      }
    })
  ]
};