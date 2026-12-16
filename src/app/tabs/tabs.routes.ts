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
        path: 'ubicacion',
        loadComponent: () =>
          import('../pages/ubicacion/ubicacion.page')
            .then(m => m.UbicacionPage)
      },
      {
        path: '',
        redirectTo: 'inicio',
        pathMatch: 'full'
      }
    ]
  }
];