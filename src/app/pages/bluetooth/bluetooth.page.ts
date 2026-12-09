import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonList,
  IonItem,
  IonLabel
} from '@ionic/angular';

import {
  BleClient
} from '@capacitor-community/bluetooth-le';

@Component({
  selector: 'app-bluetooth',
  templateUrl: './bluetooth.page.html',
  styleUrls: ['./bluetooth.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButton,
    IonList,
    IonItem,
    IonLabel
  ]
})
export class BluetoothPage {

  dispositivos: string[] = [];

  escaneando = false;

  async escanearDispositivos(): Promise<void> {

    try {

      this.dispositivos = [];
      this.escaneando = true;

      console.log('Inicializando Bluetooth...');

      await BleClient.initialize();

      console.log('Bluetooth inicializado');

      await BleClient.requestLEScan(
        {},
        (result) => {

          const nombre =
            result.device.name ||
            result.device.deviceId ||
            'Dispositivo sin nombre';

          console.log(
            'Dispositivo encontrado:',
            nombre
          );

          if (!this.dispositivos.includes(nombre)) {

            this.dispositivos.push(nombre);

          }

        }
      );

      setTimeout(async () => {

        await BleClient.stopLEScan();

        this.escaneando = false;

        console.log(
          'Escaneo Bluetooth finalizado'
        );

      }, 10000);

    } catch (error) {

      this.escaneando = false;

      console.error(
        'Error Bluetooth:',
        error
      );

      alert(
        'No fue posible acceder al Bluetooth del dispositivo.'
      );

    }

  }

}