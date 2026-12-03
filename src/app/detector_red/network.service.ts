
import { Injectable, NgZone } from '@angular/core';
import { Network } from '@capacitor/network';
import { PluginListenerHandle } from '@capacitor/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NetworkService {

  private networkListener?: PluginListenerHandle;

  private estadoConexion =
    new BehaviorSubject<boolean>(navigator.onLine);

  // Observable para actualizar la interfaz.
  conexion$ = this.estadoConexion.asObservable();

  tipoConexion = '';

  constructor(private zone: NgZone) {}

  // Consultar el estado actual de la conexión.
  async verificarConexion(): Promise<void> {

    const estado = await Network.getStatus();

    this.zone.run(() => {

      this.tipoConexion = estado.connectionType;
      this.estadoConexion.next(estado.connected);

      if (estado.connected) {

        console.log(
          `Conectado via ${estado.connectionType}`
        );

      } else {

        console.warn(
          'Sin conexión — activando modo offline'
        );

      }

    });

  }

  // Escuchar cambios de conexión.
  async iniciarDetector(): Promise<void> {

    if (this.networkListener) {
      return;
    }

    this.networkListener = await Network.addListener(
      'networkStatusChange',
      (estado) => {

        this.zone.run(() => {

          this.tipoConexion = estado.connectionType;

          this.estadoConexion.next(estado.connected);

          console.log(
            'Estado de conexión:',
            estado.connected
          );

        });

      }
    );

    await this.verificarConexion();

  }

  // Consultar la conexión desde otros servicios.
  estaConectado(): boolean {

    return this.estadoConexion.value;

  }

  // Eliminar el listener cuando sea necesario.
  async detenerDetector(): Promise<void> {

    await this.networkListener?.remove();

    this.networkListener = undefined;

  }

}
