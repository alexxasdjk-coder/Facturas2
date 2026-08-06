import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from '../public/app/app.config';
import { App } from '../public/app/app';

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
