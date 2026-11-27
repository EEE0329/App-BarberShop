import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import {
  IonMenu,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonIcon,
  IonMenuToggle,
  MenuController
} from '@ionic/angular';

import { addIcons } from 'ionicons';

import {
  homeOutline,
  cutOutline,
  calendarOutline,
  handLeftOutline,
  personOutline,
  logOutOutline
} from 'ionicons/icons';

import { BarberService } from '../../services/barber.service';

@Component({
  selector: 'app-menu-lateral',
  templateUrl: './menu-lateral.component.html',
  styleUrls: ['./menu-lateral.component.scss'],
  standalone: true,
  imports: [
    RouterLink,
    IonMenu,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonIcon,
    IonMenuToggle
  ]
})
export class MenuLateralComponent {

  constructor(
    private router: Router,
    public barber: BarberService,
    private menuController: MenuController
  ) {

    addIcons({
      homeOutline,
      cutOutline,
      calendarOutline,
      handLeftOutline,
      personOutline,
      logOutOutline
    });
  }

  async cerrarSesion() {

    await this.menuController.close('principal');

    this.barber.cerrarSesion();

    this.router.navigateByUrl(
      '/login',
      { replaceUrl: true }
    );
  }
}