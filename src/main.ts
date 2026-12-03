
import { bootstrapApplication } from '@angular/platform-browser';

import {
  APP_INITIALIZER,
  importProvidersFrom
} from '@angular/core';

import {
  RouteReuseStrategy,
  provideRouter,
  withComponentInputBinding,
  withPreloading,
  PreloadAllModules,
} from '@angular/router';

import {
  IonicRouteStrategy,
  provideIonicAngular
} from '@ionic/angular';

import { IonicStorageModule } from
  '@ionic/storage-angular';

import { AppComponent } from './app/app.component';

import { routes } from './app/app.routes';

import { OfflineSyncService } from
  './app/modo_offline/offline-sync.service';

bootstrapApplication(AppComponent, {

  providers: [

    {
      provide: RouteReuseStrategy,
      useClass: IonicRouteStrategy
    },

    provideIonicAngular(),

    provideRouter(
      routes,
      withPreloading(PreloadAllModules),
      withComponentInputBinding()
    ),

    // Configuración de Ionic Storage.
    importProvidersFrom(
      IonicStorageModule.forRoot()
    ),

    // Inicializar los datos antes de abrir las pantallas.
    {
      provide: APP_INITIALIZER,

      useFactory: (offline: OfflineSyncService) =>
        () => offline.inicializar(),

      deps: [OfflineSyncService],

      multi: true
    }

  ],

}).catch(error => console.error(error));
