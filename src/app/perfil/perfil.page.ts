import { Component } from '@angular/core';
import { Router } from '@angular/router';

import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonMenuButton,
  IonIcon,
  IonList,
  IonItem,
  IonLabel,
  IonButton,
  AlertController
} from '@ionic/angular';

import { addIcons } from 'ionicons';

import {
  personCircleOutline,
  calendarOutline,
  createOutline,
  handLeftOutline
} from 'ionicons/icons';

import { BarberService } from '../services/barber.service';

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.page.html',
  styleUrls: ['./perfil.page.scss'],
  standalone: true,
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonMenuButton,
    IonIcon,
    IonList,
    IonItem,
    IonLabel,
    IonButton
  ]
})
export class PerfilPage {

  constructor(
    public barber: BarberService,
    private router: Router,
    private alertController: AlertController
  ) {

    addIcons({
      personCircleOutline,
      calendarOutline,
      createOutline,
      handLeftOutline
    });
  }

  misCitas() {
    this.router.navigateByUrl('/tabs/citas');
  }

  gestos() {
    this.router.navigateByUrl('/tabs/gestos');
  }

  async editarPerfil() {

    const alerta = await this.alertController.create({

      header: 'Editar perfil',

      inputs: [
        {
          name: 'nombre',
          type: 'text',
          value: this.barber.obtenerUsuario()
        }
      ],

      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Guardar',
          handler: datos => {

            if (!datos.nombre.trim()) {
              return false;
            }

            this.barber.guardarUsuario(
              datos.nombre,
              this.barber.obtenerCorreo()
            );

            return true;
          }
        }
      ]
    });

    await alerta.present();
  }

  cerrarSesion() {

    this.barber.cerrarSesion();

    this.router.navigateByUrl(
      '/login',
      { replaceUrl: true }
    );
  }
}
