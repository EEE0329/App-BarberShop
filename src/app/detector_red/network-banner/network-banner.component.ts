
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonIcon } from '@ionic/angular';

import { addIcons } from 'ionicons';

import {
  wifiOutline,
  cloudOfflineOutline
} from 'ionicons/icons';

import { NetworkService } from '../network.service';

@Component({
  selector: 'app-network-banner',
  templateUrl: './network-banner.component.html',
  styleUrls: ['./network-banner.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonIcon
  ]
})
export class NetworkBannerComponent {

  constructor(public network: NetworkService) {

    addIcons({
      wifiOutline,
      cloudOfflineOutline
    });

  }

}
