import { Routes } from '@angular/router';
import { authGuard } from './guards/auth-guard';

export const routes: Routes = [

  // Inicio de sesión
  {
    path: 'login',
    loadComponent: () =>
      import('./login/login.page')
        .then(m => m.LoginPage)
  },

  // Navegación principal
  {
    path: 'tabs',
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    loadChildren: () =>
      import('./tabs/tabs.routes')
        .then(m => m.routes)
  },

  // Conectividad Bluetooth
  {
    path: 'bluetooth',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/bluetooth/bluetooth.page')
        .then(m => m.BluetoothPage)
  },

  // Geolocalización
  {
    path: 'ubicacion',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/ubicacion/ubicacion.page')
        .then(m => m.UbicacionPage)
  },

  // Ruta inicial
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  // Rutas no encontradas
  {
    path: '**',
    redirectTo: 'login'
  }

];