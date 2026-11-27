import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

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
  IonButton,
  IonFab,
  IonFabButton,
  IonIcon
} from '@ionic/angular';

import { addIcons } from 'ionicons';

import {
  addOutline,
  chevronForwardOutline
} from 'ionicons/icons';

import { BarberService } from '../../services/barber.service';

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss'],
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
    IonButton,
    IonFab,
    IonFabButton,
    IonIcon
  ]
})
export class InicioPage {

  constructor(
    public barber: BarberService,
    private router: Router
  ) {
    addIcons({
      addOutline,
      chevronForwardOutline
    });
  }

  reservar(id?: number) {

    if (id !== undefined) {
      this.barber.servicioSeleccionado = id;
    }

    this.router.navigate(['/tabs/citas']);
  }
}
