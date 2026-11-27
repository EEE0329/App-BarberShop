import { Component } from '@angular/core';

import {
  IonApp,
  IonRouterOutlet
} from '@ionic/angular';

import {
  MenuLateralComponent
} from './menu/menu-lateral/menu-lateral.component';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  standalone: true,
  imports: [
    IonApp,
    IonRouterOutlet,
    MenuLateralComponent
  ]
})
export class AppComponent {}