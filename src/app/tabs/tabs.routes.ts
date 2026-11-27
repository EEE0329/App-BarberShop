/*import type { Routes } from '@angular/router';

import { TabsPage } from './tabs.page';

export const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      {
        path: 'tab1',
        loadComponent: () => import('../tab1/tab1.page').then((m) => m.Tab1Page),
      },
      {
        path: 'tab2',
        loadComponent: () => import('../tab2/tab2.page').then((m) => m.Tab2Page),
      },
      {
        path: 'tab3',
        loadComponent: () => import('../tab3/tab3.page').then((m) => m.Tab3Page),
      },
      {
        path: '',
        redirectTo: '/tabs/tab1',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '',
    redirectTo: '/tabs/tab1',
    pathMatch: 'full',
  },
];*/
import { Routes } from '@angular/router';
import { TabsPage } from './tabs.page';

export const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      {
        path: 'inicio',
        loadComponent: () =>
          import('../interface/inicio/inicio.page')
            .then(m => m.InicioPage)
      },
      {
        path: 'servicios',
        loadComponent: () =>
          import('../interface/servicios/servicios.page')
            .then(m => m.ServiciosPage)
      },
      {
        path: 'citas',
        loadComponent: () =>
          import('../interface/citas/citas.page')
            .then(m => m.CitasPage)
      },
      {
        path: 'gestos',
        loadComponent: () =>
          import('../gestos/gestos/gestos.page')
            .then(m => m.GestosPage)
      },
      {
        path: 'perfil',
        loadComponent: () =>
          import('../perfil/perfil.page')
            .then(m => m.PerfilPage)
      },
      {
        path: '',
        redirectTo: 'inicio',
        pathMatch: 'full'
      }
    ]
  }
];