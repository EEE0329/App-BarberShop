/*import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./tabs/tabs.routes').then((m) => m.routes),
  },
  {
    path: 'inicio',
    loadComponent: () => import('./interface/inicio/inicio.page').then((m) => m.InicioPage),
  },
  {
    path: 'servicios',
    loadComponent: () => import('./interface/servicios/servicios.page').then((m) => m.ServiciosPage),
  },
  {
    path: 'citas',
    loadComponent: () => import('./interface/citas/citas.page').then((m) => m.CitasPage),
  },
  {
    path: 'gestos',
    loadComponent: () => import('./gestos/gestos/gestos.page').then((m) => m.GestosPage),
  },
  {
    path: 'menu-lateral',
    loadComponent: () => import('./menu/menu-lateral/menu-lateral.page').then((m) => m.MenuLateralPage),
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'perfil',
    loadComponent: () => import('./perfil/perfil.page').then((m) => m.PerfilPage),
  },
];
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./login/login.page')
        .then(m => m.LoginPage)
  },
  {
    path: 'tabs',
    loadChildren: () =>
      import('./tabs/tabs.routes')
        .then(m => m.routes)
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];*/

import { Routes } from '@angular/router';
import { authGuard } from './guards/auth-guard';

export const routes: Routes = [

  {
    path: 'login',
    loadComponent: () =>
      import('./login/login.page')
        .then(m => m.LoginPage)
  },

  {
    path: 'tabs',
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    loadChildren: () =>
      import('./tabs/tabs.routes')
        .then(m => m.routes)
  },

  {
    path: 'bluetooth',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/bluetooth/bluetooth.page')
        .then(m => m.BluetoothPage)
  },

  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  {
    path: '**',
    redirectTo: 'login'
  }

];