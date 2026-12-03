
import { Injectable } from '@angular/core';

import { OfflineSyncService } from
  '../modo_offline/offline-sync.service';

export interface Servicio {

  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  duracion: number;

}

export interface Cita {

  id: number;
  servicio: string;
  barbero: string;
  fecha: string;
  hora: string;
  precio: number;
  duracion: number;

}

@Injectable({
  providedIn: 'root'
})
export class BarberService {

  constructor(
    private offline: OfflineSyncService
  ) {}

  estaLogueado(): boolean {

    return !!localStorage.getItem('correo');

  }

  servicios: Servicio[] = [

    {
      id: 1,
      nombre: 'Corte Clásico',
      descripcion: 'Corte tradicional a tu medida.',
      precio: 300,
      duracion: 30
    },

    {
      id: 2,
      nombre: 'Fade',
      descripcion: 'Degradado limpio y definido.',
      precio: 400,
      duracion: 45
    },

    {
      id: 3,
      nombre: 'Arreglo de Barba',
      descripcion: 'Perfilado y arreglo de barba.',
      precio: 200,
      duracion: 20
    }

  ];

  barberos = [

    'Luis Martínez',
    'Carlos Rodríguez',
    'Miguel Pérez'

  ];

  horarios = [

    '09:00',
    '10:00',
    '11:00',
    '12:00',
    '14:00',
    '15:00',
    '16:00',
    '17:00'

  ];

  servicioSeleccionado = 0;

  // Consultar citas almacenadas localmente.
  obtenerCitas(): Cita[] {

    return this.offline.cargarLocal();

  }

  // Guardar una cita mediante Ionic Storage.
  async guardarCita(cita: Cita): Promise<boolean> {

    return await this.offline.crearCita(cita);

  }

  // Eliminar una cita y registrar el cambio.
  async eliminarCita(id: number): Promise<void> {

    await this.offline.eliminarCita(id);

  }

  obtenerUsuario(): string {

    return localStorage.getItem('usuario')
      || 'Cliente';

  }

  obtenerCorreo(): string {

    return localStorage.getItem('correo')
      || '';

  }

  guardarUsuario(nombre: string, correo: string) {

    localStorage.setItem('usuario', nombre);

    localStorage.setItem('correo', correo);

  }

  cerrarSesion() {

    localStorage.removeItem('usuario');

    localStorage.removeItem('correo');

  }

}
