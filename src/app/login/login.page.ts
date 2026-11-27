import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import {
  IonContent,
  IonInput,
  IonItem,
  IonButton,
  IonIcon,
  AlertController
} from '@ionic/angular';

import { addIcons } from 'ionicons';
import { cutOutline } from 'ionicons/icons';

import { BarberService } from '../services/barber.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    FormsModule,
    IonContent,
    IonInput,
    IonItem,
    IonButton
  ]
})
export class LoginPage {

  correo = '';
  password = '';
  nombre = '';

  constructor(
    private router: Router,
    private barber: BarberService,
    private alertController: AlertController
  ) {
    addIcons({ cutOutline });
  }

  async iniciarSesion() {

    if (
      !this.correo.includes('@') ||
      this.password.length < 4
    ) {

      const alerta = await this.alertController.create({
        header: 'Datos incorrectos',
        message: 'Introduce un correo válido y una contraseña de al menos 4 caracteres.',
        buttons: ['Aceptar']
      });

      await alerta.present();
      return;
    }

    const usuario = this.nombre.trim()
      || this.correo.split('@')[0];

    this.barber.guardarUsuario(
      usuario,
      this.correo
    );

    this.router.navigateByUrl(
      '/tabs/inicio',
      { replaceUrl: true }
    );
  }
}