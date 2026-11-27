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
    IonRefresherContent
  ]
})

export class CitasPage {

  servicioId = 0;
  barbero = '';
  fecha = '';
  hora = '';

  citas: Cita[] = [];

  hoy = new Date(
    Date.now() -
    new Date().getTimezoneOffset() * 60000
  ).toISOString().slice(0, 10);

  constructor(
    public barber: BarberService,
    private alertController: AlertController,
    private toastController: ToastController,
    private cdr: ChangeDetectorRef
  ) {}

  ionViewWillEnter() {

    this.resetFormulario();

    this.servicioId = this.barber.servicioSeleccionado;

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

    if (momento.getTime() <= Date.now()) {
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

    const guardada = this.barber.guardarCita(cita);

    if (!guardada) {

      await this.mostrarMensaje(
        'Este horario ya está reservado.'
      );

      return;
    }

    this.cargarCitas();

    this.resetFormulario();

    await this.mostrarMensaje(
    '¡Cita reservada correctamente!'
    );
  }

  async eliminarCita(id: number, sliding: IonItemSliding) {

    const alerta = await this.alertController.create({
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

      this.barber.eliminarCita(id);

      this.citas = this.barber.obtenerCitas();

      this.cdr.detectChanges();

      await this.mostrarMensaje(
        'Cita eliminada correctamente.'
      );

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