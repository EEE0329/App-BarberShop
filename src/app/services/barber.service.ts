import { Injectable } from '@angular/core';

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

  obtenerCitas(): Cita[] {
    const datos = localStorage.getItem('citas');

    return datos ? JSON.parse(datos) : [];
  }

  // Guarda una cita si el horario está disponible//
  guardarCita(cita: Cita): boolean {

    const citas = this.obtenerCitas();

    const ocupada = citas.some(c =>
      c.fecha === cita.fecha &&
      c.barbero === cita.barbero &&
      c.hora === cita.hora
    );

    if (ocupada) {
      return false;
    }
    
    // Agrega y guarda la nueva cita//
    citas.push(cita);

    localStorage.setItem(
      'citas',
      JSON.stringify(citas)
    );

    return true;
  }
   
  // Elimina una cita por su identificador//
  eliminarCita(id: number): void {

    const citas = this.obtenerCitas()
      .filter(cita => cita.id !== id);

    localStorage.setItem(
      'citas',
      JSON.stringify(citas)
    );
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