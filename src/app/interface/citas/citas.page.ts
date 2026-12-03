
import {
  Component,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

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
  IonSelect,
  IonSelectOption,
  IonDatetime,
  IonButton,
  IonItemSliding,
  IonItemOptions,
  IonItemOption,
  IonRefresher,
  IonRefresherContent,
  AlertController,
  ToastController
} from '@ionic/angular';

import {
  BarberService,
  Cita
} from '../../services/barber.service';

import { NetworkBannerComponent } from
  '../../detector_red/network-banner/network-banner.component';

import { NetworkService } from
  '../../detector_red/network.service';

import { OfflineSyncService } from
  '../../modo_offline/offline-sync.service';

@Component({

  selector: 'app-citas',

  templateUrl: './citas.page.html',

  styleUrls: ['./citas.page.scss'],

  standalone: true,

  imports: [

    CommonModule,
    FormsModule,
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
    IonSelect,
    IonSelectOption,
    IonDatetime,
    IonButton,
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
    IonRefresher,
    IonRefresherContent,
    NetworkBannerComponent

  ]

})
export class CitasPage {

  servicioId = 0;
  barbero = '';
  fecha = '';
  hora = '';

  guardando = false;

  citas: Cita[] = [];

  hoy = new Date(
    Date.now() -
    new Date().getTimezoneOffset() * 60000
  ).toISOString().slice(0, 10);

  constructor(

    public barber: BarberService,

    private alertController: AlertController,

    private toastController: ToastController,

    private cdr: ChangeDetectorRef,

    public network: NetworkService,

    public offline: OfflineSyncService

  ) {}

  ionViewWillEnter() {

    this.resetFormulario();

    this.servicioId =
      this.barber.servicioSeleccionado;

    this.barber.servicioSeleccionado = 0;

    this.cargarCitas();

  }

  get servicioActual() {

    return this.barber.servicios.find(
      s => s.id === this.servicioId
    );

  }

  cargarCitas() {

    this.citas = this.barber.obtenerCitas();

  }

  async mostrarMensaje(mensaje: string) {

    const toast = await this.toastController.create({

      message: mensaje,

      duration: 2500,

      position: 'top',

      color: 'primary'

    });

    await toast.present();

  }

  async confirmarCita() {

    if (this.guardando) {
      return;
    }

    const servicio = this.servicioActual;

    if (
      !servicio ||
      !this.barbero ||
      !this.fecha ||
      !this.hora
    ) {

      await this.mostrarMensaje(
        'Completa todos los campos.'
      );

      return;

    }

    const fechaCita = this.fecha.split('T')[0];

    const momento = new Date(
      fechaCita + 'T' + this.hora + ':00'
    );

    if (
      !Number.isFinite(momento.getTime()) ||
      momento.getTime() <= Date.now()
    ) {

      await this.mostrarMensaje(
        'Selecciona una fecha y hora futura.'
      );

      return;

    }

    const cita: Cita = {

      id: Date.now(),

      servicio: servicio.nombre,

      barbero: this.barbero,

      fecha: fechaCita,

      hora: this.hora,

      precio: servicio.precio,

      duracion: servicio.duracion

    };

    this.guardando = true;

    try {

      // Esperar que Ionic Storage guarde la cita.
      const guardada =
        await this.barber.guardarCita(cita);

      if (!guardada) {

        await this.mostrarMensaje(
          'Este horario ya está reservado.'
        );

        return;

      }

      this.cargarCitas();

      this.resetFormulario();

      this.cdr.detectChanges();

      if (this.network.estaConectado()) {

        await this.mostrarMensaje(
          '¡Cita guardada correctamente!'
        );

      } else {

        await this.mostrarMensaje(
          'Cita guardada sin conexión. Pendiente de sincronización.'
        );

      }

    } catch (error) {

      console.error(error);

      await this.mostrarMensaje(
        'No se pudo guardar la cita. Intenta nuevamente.'
      );

    } finally {

      this.guardando = false;

    }

  }

  async eliminarCita(
    id: number,
    sliding: IonItemSliding
  ) {

    const alerta =
      await this.alertController.create({

        header: 'Cancelar cita',

        message: '¿Deseas eliminar esta cita?',

        buttons: [

          {
            text: 'No',
            role: 'cancel'
          },

          {
            text: 'Eliminar',
            role: 'confirm'
          }

        ]

      });

    await alerta.present();

    const { role } = await alerta.onDidDismiss();

    await sliding.close();

    if (role === 'confirm') {

      try {

        // Esperar la eliminación en Ionic Storage.
        await this.barber.eliminarCita(id);

        this.cargarCitas();

        this.cdr.detectChanges();

        await this.mostrarMensaje(
          this.network.estaConectado()
            ? 'Cita eliminada correctamente.'
            : 'Cita eliminada localmente. Cambio pendiente.'
        );

      } catch (error) {

        console.error(error);

        await this.mostrarMensaje(
          'No se pudo eliminar la cita.'
        );

      }

    }

  }

  actualizar(event: any) {

    this.cargarCitas();

    setTimeout(() => {

      event.target.complete();

    }, 500);

  }

  resetFormulario(): void {

    this.servicioId = 0;
    this.barbero = '';
    this.fecha = '';
    this.hora = '';

  }

  ionViewWillLeave() {

    this.resetFormulario();

  }

}
