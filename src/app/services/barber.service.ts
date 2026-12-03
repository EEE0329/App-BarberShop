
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

// Registra el servicio para utilizarlo en toda la aplicación//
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

  // Servicios disponibles en la barbería//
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

  // Barberos disponibles//
  barberos = [

    'Luis Martínez',
    'Carlos Rodríguez',
    'Miguel Pérez'

  ];

  // Horarios disponibles para reservar//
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

  // Identificador del servicio seleccionado//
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

  // Obtiene el nombre del usuario//
  obtenerUsuario(): string {

    return localStorage.getItem('usuario')
      || 'Cliente';

  }

  // Obtiene el correo del usuario//
  obtenerCorreo(): string {

    return localStorage.getItem('correo')
      || '';

  }

  // Guarda los datos del usuario//
  guardarUsuario(nombre: string, correo: string) {

    localStorage.setItem('usuario', nombre);

    localStorage.setItem('correo', correo);

  }

  // Cierra la sesión y elimina los datos del usuario//
  cerrarSesion() {

    localStorage.removeItem('usuario');

    localStorage.removeItem('correo');

  }

}
