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
  IonButton,
  IonRefresher,
  IonRefresherContent
} from '@ionic/angular';

import { BarberService } from '../../services/barber.service';

@Component({
  selector: 'app-servicios',
  templateUrl: './servicios.page.html',
  styleUrls: ['./servicios.page.scss'],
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
    IonButton,
    IonRefresher,
    IonRefresherContent
  ]
})
export class ServiciosPage {

  constructor(
    public barber: BarberService,
    private router: Router
  ) {}

  seleccionar(id: number) {

    this.barber.servicioSeleccionado = id;

    this.router.navigate(['/tabs/citas']);
  }

  actualizar(event: any) {

    setTimeout(() => {
      event.target.complete();
    }, 600);
  }
}