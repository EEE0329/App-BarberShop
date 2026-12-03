import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NetworkBannerComponent } from
  '../../detector_red/network-banner/network-banner.component';

import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonMenuButton,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonList,
  IonItem,
  IonLabel,
  IonItemSliding,
  IonItemOptions,
  IonItemOption,
  IonRefresher,
  IonRefresherContent,
  IonButton,
  ActionSheetController,
  AlertController,
  ToastController
} from '@ionic/angular';

import {
  BarberService,
  Cita
} from '../../services/barber.service';

@Component({
  selector: 'app-gestos',
  templateUrl: './gestos.page.html',
  styleUrls: ['./gestos.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonMenuButton,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonList,
    IonItem,
    IonLabel,
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
    IonRefresher,
    IonRefresherContent,
    IonButton,
    NetworkBannerComponent
  ]
})
export class GestosPage {

  citas: Cita[] = [];

  escala = 1;
  escalaInicial = 1;
  distanciaInicial = 0;

  temporizador: any;

  inicioX = 0;
  inicioY = 0;

  constructor(
    private barber: BarberService,
    private actionSheetController: ActionSheetController,
    private alertController: AlertController,
    private toastController: ToastController
  ) {}

  ionViewWillEnter() {
    this.cargarCitas();
  }

  ionViewWillLeave() {
    this.cancelarPresion();
  }

  cargarCitas() {
    this.citas = this.barber.obtenerCitas();
  }

  // GESTO 1: SWIPE

  async eliminar(id: number) {

    try {

      await this.barber.eliminarCita(id);

      this.cargarCitas();

      const toast =
        await this.toastController.create({

          message: 'Cita eliminada correctamente.',

          duration: 1500,

          color: 'primary'

        });

      await toast.present();

    } catch (error) {

      console.error(error);

      const toast =
        await this.toastController.create({

          message: 'No se pudo eliminar la cita.',

          duration: 2000,

          color: 'danger'

        });

      await toast.present();

    }

  }

  // GESTO 2: PULL-TO-REFRESH

  actualizar(event: any) {

    this.cargarCitas();

    setTimeout(async () => {

      event.target.complete();

      const toast =
        await this.toastController.create({
          message: 'Citas actualizadas',
          duration: 1500
        });

      await toast.present();

    }, 500);
  }

  // GESTO 3: PINCH / ZOOM

  calcularDistancia(event: TouchEvent): number {

    const dedo1 = event.touches[0];
    const dedo2 = event.touches[1];

    return Math.hypot(
      dedo1.clientX - dedo2.clientX,
      dedo1.clientY - dedo2.clientY
    );
  }

  iniciarZoom(event: TouchEvent) {

    if (event.touches.length === 2) {

      this.distanciaInicial =
        this.calcularDistancia(event);

      this.escalaInicial = this.escala;
    }
  }

  moverZoom(event: TouchEvent) {

    if (
      event.touches.length === 2 &&
      this.distanciaInicial > 0
    ) {

      const distanciaActual =
        this.calcularDistancia(event);

      const nuevaEscala =
        this.escalaInicial *
        distanciaActual /
        this.distanciaInicial;

      this.escala = Math.min(
        4,
        Math.max(1, nuevaEscala)
      );
    }
  }

  finalizarZoom() {
    this.distanciaInicial = 0;
  }

  restablecerZoom() {
    this.escala = 1;
  }

  // GESTO 4: LONG-PRESS

  iniciarPresion(event: PointerEvent, cita: Cita) {

    this.cancelarPresion();

    this.inicioX = event.clientX;
    this.inicioY = event.clientY;

    this.temporizador = setTimeout(() => {

      this.abrirMenuContextual(cita);

    }, 700);
  }

  moverPresion(event: PointerEvent) {

    const distancia = Math.hypot(
      event.clientX - this.inicioX,
      event.clientY - this.inicioY
    );

    if (distancia > 10) {
      this.cancelarPresion();
    }
  }

  cancelarPresion() {
    clearTimeout(this.temporizador);
  }

  async abrirMenuContextual(cita: Cita) {

    const menu =
      await this.actionSheetController.create({

        header: cita.servicio,

        buttons: [
          {
            text: 'Ver detalles',
            handler: () => {
              this.verDetalles(cita);
            }
          },
          {
            text: 'Eliminar cita',
            role: 'destructive',
            handler: async () => {
             await this.eliminar(cita.id);
            }
          },
          {
            text: 'Cancelar',
            role: 'cancel'
          }
        ]
      });

    await menu.present();
  }

  async verDetalles(cita: Cita) {

    const alerta =
      await this.alertController.create({

        header: cita.servicio,

        message:
          'Barbero: ' + cita.barbero +
          ' | Fecha: ' + cita.fecha +
          ' | Hora: ' + cita.hora +
          ' | Precio: RD$' + cita.precio,

        buttons: ['Aceptar']
      });

    await alerta.present();
  }
}