
import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { BehaviorSubject } from 'rxjs';

import { NetworkService } from
  '../detector_red/network.service';

import type { Cita } from
  '../services/barber.service';

export interface OperacionPendiente {

  id: string;
  tipo: 'crear' | 'eliminar';
  datos: Cita | { id: number };
  fecha: string;

}

interface EstadoLocal {

  citas: Cita[];
  cola: OperacionPendiente[];
  historial: OperacionPendiente[];

}

@Injectable({
  providedIn: 'root'
})
export class OfflineSyncService {

  private readonly KEY_DATA = 'sync_data';

  private db!: Storage;

  private estado: EstadoLocal = {
    citas: [],
    cola: [],
    historial: []
  };

  private sincronizando = false;

  // Serializa las modificaciones del almacenamiento.
  private tareas: Promise<unknown> = Promise.resolve();

  private pendientesSubject =
    new BehaviorSubject<number>(0);

  pendientes$ =
    this.pendientesSubject.asObservable();

  private mensajeSubject =
    new BehaviorSubject<string>('');

  mensaje$ =
    this.mensajeSubject.asObservable();

  constructor(
    private storage: Storage,
    private network: NetworkService
  ) {}

  // Inicializa almacenamiento al abrir la aplicación.
  async inicializar(): Promise<void> {

    this.db = await this.storage.create();

    const guardado = await this.db.get(this.KEY_DATA);

    if (guardado) {

      this.estado = guardado;

    } else {

      // Migra las citas que ya existían en localStorage.
      const anteriores = localStorage.getItem('citas');

      this.estado = {
        citas: anteriores ? JSON.parse(anteriores) : [],
        cola: [],
        historial: []
      };

      await this.db.set(
        this.KEY_DATA,
        this.estado
      );

    }

    this.actualizarPendientes();

    await this.network.iniciarDetector();

    // Sincroniza automáticamente al recuperar la red.
    this.network.conexion$.subscribe(conectado => {

      if (conectado) {

        void this.sincronizarCola();

      } else {

        this.mensajeSubject.next(
          'Estás sin conexión, tus datos se guardarán localmente.'
        );

      }

    });

  }

  // Evita escrituras simultáneas sobre los mismos datos.
  private ejecutar<T>(
    tarea: () => Promise<T>
  ): Promise<T> {

    const resultado = this.tareas.then(tarea);

    this.tareas = resultado.catch(() => undefined);

    return resultado;

  }

  // Guarda el estado completo en Ionic Storage.
  private async guardarLocal(
    estado: EstadoLocal
  ): Promise<void> {

    await this.db.set(this.KEY_DATA, estado);

    this.estado = estado;

    this.actualizarPendientes();

  }

  // Recupera las citas desde la memoria local.
  cargarLocal(): Cita[] {

    return this.estado.citas.map(cita => ({
      ...cita
    }));

  }

  // Recupera operaciones pendientes.
  obtenerCola(): OperacionPendiente[] {

    return [...this.estado.cola];

  }

  private actualizarPendientes(): void {

    this.pendientesSubject.next(
      this.estado.cola.length
    );

  }

  // Crea una cita y registrar su operación pendiente.
  async crearCita(cita: Cita): Promise<boolean> {

    const guardada = await this.ejecutar(async () => {

      const ocupada = this.estado.citas.some(c =>
        c.fecha === cita.fecha &&
        c.barbero === cita.barbero &&
        c.hora === cita.hora
      );

      if (ocupada) {
        return false;
      }

      await this.encolarCambio(
        'crear',
        cita,
        [...this.estado.citas, cita]
      );

      return true;

    });

    if (guardada) {

      this.procesarCambio();

    }

    return guardada;

  }

  // Elimina una cita y registrar su eliminación.
  async eliminarCita(id: number): Promise<void> {

    await this.ejecutar(async () => {

      const existe = this.estado.citas.some(
        cita => cita.id === id
      );

      if (!existe) {
        return;
      }

      const citas = this.estado.citas.filter(
        cita => cita.id !== id
      );

      await this.encolarCambio(
        'eliminar',
        { id },
        citas
      );

    });

    this.procesarCambio();

  }

  // Agrega una operación a la cola.
  private async encolarCambio(
    tipo: 'crear' | 'eliminar',
    datos: Cita | { id: number },
    citas: Cita[]
  ): Promise<void> {

    const operacion: OperacionPendiente = {

      id: Date.now().toString() +
        Math.random().toString(36).slice(2),

      tipo,

      datos,

      fecha: new Date().toISOString()

    };

    await this.guardarLocal({

      ...this.estado,

      citas,

      cola: [
        ...this.estado.cola,
        operacion
      ]

    });

  }

  private procesarCambio(): void {

    if (this.network.estaConectado()) {

      void this.sincronizarCola();

    } else {

      this.mensajeSubject.next(
        'Datos guardados localmente. Pendientes de sincronización.'
      );

    }

  }

  // Procesa automáticamente la cola pendiente.
  async sincronizarCola(): Promise<void> {

    if (
      this.sincronizando ||
      !this.network.estaConectado()
    ) {
      return;
    }

    this.sincronizando = true;

    try {

      if (this.obtenerCola().length === 0) {

        this.mensajeSubject.next('');

        return;

      }

      this.mensajeSubject.next(
        'Sincronizando datos pendientes...'
      );

      let procesadas = 0;

      while (this.network.estaConectado()) {

        const operacion = this.obtenerCola()[0];

        if (!operacion) {
          break;
        }

        await this.enviarAlServidor(operacion);

        if (!this.network.estaConectado()) {
          break;
        }

        await this.ejecutar(async () => {

          // Registra la operación procesada y retirarla
          // de la cola en una sola escritura local.
          await this.guardarLocal({

            ...this.estado,

            historial: [
              ...this.estado.historial,
              operacion
            ],

            cola: this.estado.cola.filter(
              item => item.id !== operacion.id
            )

          });

        });

        procesadas++;

      }

      if (this.obtenerCola().length === 0) {

        this.mensajeSubject.next(
          `Sincronización completada: ${procesadas} operación(es).`
        );

      } else {

        this.mensajeSubject.next(
          'Sin conexión. Se conservaron los datos pendientes.'
        );

      }

    } catch (error) {

      console.error(
        'Error de sincronización:',
        error
      );

      this.mensajeSubject.next(
        'No se pudo sincronizar. Tus datos siguen guardados.'
      );

    } finally {

      this.sincronizando = false;

    }

  }

  // Local storage. En caso de luego tener un server, actualizar.
  private async enviarAlServidor(
    operacion: OperacionPendiente
  ): Promise<void> {

    await new Promise<void>(resolve => {

      setTimeout(resolve, 1200);

    });

    if (!this.network.estaConectado()) {

      throw new Error('Conexión interrumpida');

    }

    console.log(
      'Procesamiento simulado:',
      operacion
    );

  }

}
