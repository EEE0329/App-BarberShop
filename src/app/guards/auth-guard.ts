import { inject } from '@angular/core';

import {
  CanActivateFn,
  Router
} from '@angular/router';

import { BarberService } from '../services/barber.service';

export const authGuard: CanActivateFn = () => {

  const barber = inject(BarberService);
  const router = inject(Router);

  if (barber.estaLogueado()) {
    return true;
  }

  return router.createUrlTree(['/login']);

};