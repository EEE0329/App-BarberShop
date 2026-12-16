
import {
  Component,
  OnDestroy,
  ChangeDetectorRef,
  ElementRef,
  ViewChild
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonSpinner
} from '@ionic/angular';

import { Geolocation } from '@capacitor/geolocation';
import { Motion } from '@capacitor/motion';
import { PluginListenerHandle } from '@capacitor/core';

import * as L from 'leaflet';

@Component({
  selector: 'app-ubicacion',
  templateUrl: './ubicacion.page.html',
  styleUrls: ['./ubicacion.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButton,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonSpinner
  ]
})
export class UbicacionPage implements OnDestroy {

  @ViewChild('contenedorMapa')
  contenedorMapa?: ElementRef<HTMLDivElement>;

  // ==========================================
  // UBICACIÓN GPS
  // ==========================================

  latitud: number | null = null;
  longitud: number | null = null;
  precision: number | null = null;

  // Estado de la interfaz
  cargando = false;
  rastreando = false;
  mensajeError = '';

  // ==========================================
  // GEOFENCING
  // ==========================================

  radioGeofencing = 500;

  latitudBarberia: number | null = null;
  longitudBarberia: number | null = null;

  distanciaBarberia: number | null = null;
  dentroZona = false;

  // ==========================================
  // ACELERÓMETRO
  // ==========================================

  acelerometroActivo = false;
  iniciandoAcelerometro = false;

  aceleracionX = 0;
  aceleracionY = 0;
  aceleracionZ = 0;

  movimientoDetectado = false;

  private listenerAcelerometro:
    PluginListenerHandle | null = null;

  private aceleracionAnterior = {
    x: 0,
    y: 0,
    z: 0
  };

  // ==========================================
  // CONTROL DE SOLICITUDES
  // ==========================================

  private solicitudId = 0;
  private destruido = false;

  // ==========================================
  // CONTROL DEL RASTREO GPS
  // ==========================================

  private watchId: string | null = null;
  private iniciandoRastreo = false;
  private cancelacionRastreo = 0;

  // ==========================================
  // MAPA LEAFLET
  // ==========================================

  private mapa: L.Map | null = null;

  private marcador: L.CircleMarker | null = null;

  private circuloGeofencing: L.Circle | null = null;

  private marcadorBarberia: L.CircleMarker | null = null;

  private temporizadorMapa?: ReturnType<typeof setTimeout>;

  constructor(
    private cdr: ChangeDetectorRef
  ) {}

  // ==========================================
  // ACTUALIZAR INTERFAZ
  // ==========================================

  private actualizarVista(): void {

    if (!this.destruido) {
      this.cdr.detectChanges();
    }
  }

  // ==========================================
  // LIMITAR TIEMPO DE ESPERA
  // ==========================================

  private conLimite<T>(
    promesa: Promise<T>,
    tiempo: number
  ): Promise<T> {

    return new Promise<T>((resolve, reject) => {

      const temporizador = setTimeout(() => {
        reject(new Error('TIMEOUT_APP'));
      }, tiempo);

      promesa.then(
        resultado => {
          clearTimeout(temporizador);
          resolve(resultado);
        },
        error => {
          clearTimeout(temporizador);
          reject(error);
        }
      );
    });
  }

  // ==========================================
  // VERIFICAR PERMISOS GPS
  // ==========================================

  private async verificarPermisos(): Promise<void> {

    let permisos = await this.conLimite(
      Geolocation.checkPermissions(),
      10000
    );

    if (
      permisos.location !== 'granted' &&
      permisos.coarseLocation !== 'granted'
    ) {

      permisos = await this.conLimite(
        Geolocation.requestPermissions(),
        30000
      );
    }

    if (
      permisos.location !== 'granted' &&
      permisos.coarseLocation !== 'granted'
    ) {

      throw new Error('PERMISSION_DENIED');
    }
  }

  // ==========================================
  // PROCESAR ERRORES GPS
  // ==========================================

  private procesarError(error: unknown): void {

    console.error('Error GPS:', error);

    const mensaje = String(
      error instanceof Error ? error.message : error
    ).toLowerCase();

    if (
      mensaje.includes('permission') ||
      mensaje.includes('denied')
    ) {

      this.mensajeError =
        'Permiso de ubicación denegado. Revisa los ajustes.';

    } else if (
      mensaje.includes('disabled') ||
      mensaje.includes('location services')
    ) {

      this.mensajeError =
        'La ubicación está desactivada. Actívala en el teléfono.';

    } else if (mensaje.includes('timeout')) {

      this.mensajeError =
        'Tiempo de espera agotado. Comprueba el GPS.';

    } else {

      this.mensajeError =
        'No fue posible obtener la ubicación.';
    }

    this.actualizarVista();
  }

  // ==========================================
  // CALCULAR DISTANCIA HAVERSINE
  // ==========================================

  private calcularDistancia(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {

    const radioTierra = 6371000;

    const rad = (grados: number) =>
      grados * Math.PI / 180;

    const dLat = rad(lat2 - lat1);
    const dLon = rad(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(rad(lat1)) *
      Math.cos(rad(lat2)) *
      Math.sin(dLon / 2) ** 2;

    const c = 2 * Math.atan2(
      Math.sqrt(a),
      Math.sqrt(1 - a)
    );

    return radioTierra * c;
  }

  // ==========================================
  // VERIFICAR GEOFENCING
  // ==========================================

  private verificarGeofencing(): void {

    if (
      this.latitud === null ||
      this.longitud === null ||
      this.latitudBarberia === null ||
      this.longitudBarberia === null
    ) {

      this.distanciaBarberia = null;
      this.dentroZona = false;

      return;
    }

    this.distanciaBarberia = this.calcularDistancia(
      this.latitud,
      this.longitud,
      this.latitudBarberia,
      this.longitudBarberia
    );

    this.dentroZona =
      this.distanciaBarberia <= this.radioGeofencing;
  }

  // ==========================================
  // ESTABLECER UBICACIÓN DE LA BARBERÍA
  // ==========================================

  establecerUbicacionBarberia(
    latitud: number,
    longitud: number
  ): void {

    this.latitudBarberia = latitud;
    this.longitudBarberia = longitud;

    this.verificarGeofencing();

    this.actualizarVista();

    this.mostrarMapa();
  }

  // ==========================================
  // ACTUALIZAR POSICIÓN GPS
  // ==========================================

  private actualizarPosicion(
    latitud: number,
    longitud: number,
    precision: number
  ): void {

    this.latitud = latitud;
    this.longitud = longitud;
    this.precision = precision;

    this.mensajeError = '';

    this.verificarGeofencing();

    this.actualizarVista();

    if (this.temporizadorMapa) {
      clearTimeout(this.temporizadorMapa);
    }

    this.temporizadorMapa = setTimeout(() => {

      if (!this.destruido) {
        this.mostrarMapa();
      }

    }, 200);
  }

  // ==========================================
  // OBTENER UBICACIÓN GPS
  // ==========================================

  async obtenerUbicacion(): Promise<void> {

    if (this.cargando || this.destruido) {
      return;
    }

    const id = ++this.solicitudId;

    this.cargando = true;
    this.mensajeError = '';

    this.actualizarVista();

    try {

      await this.verificarPermisos();

      const posicion = await this.conLimite(
        Geolocation.getCurrentPosition({
          enableHighAccuracy: false,
          timeout: 30000,
          maximumAge: 10000
        }),
        35000
      );

      if (
        id !== this.solicitudId ||
        this.destruido
      ) {
        return;
      }

      this.actualizarPosicion(
        posicion.coords.latitude,
        posicion.coords.longitude,
        posicion.coords.accuracy
      );

      console.log(
        'Ubicación obtenida:',
        posicion.coords
      );

    } catch (error) {

      if (
        id === this.solicitudId &&
        !this.destruido
      ) {

        this.procesarError(error);
      }

    } finally {

      if (
        id === this.solicitudId &&
        !this.destruido
      ) {

        this.cargando = false;

        this.actualizarVista();
      }
    }
  }

  // ==========================================
  // INICIAR RASTREO CONTINUO GPS
  // ==========================================

  async iniciarRastreo(): Promise<void> {

    if (
      this.rastreando ||
      this.iniciandoRastreo ||
      this.destruido
    ) {
      return;
    }

    const token = ++this.cancelacionRastreo;

    this.iniciandoRastreo = true;
    this.mensajeError = '';

    this.actualizarVista();

    try {

      await this.verificarPermisos();

      if (
        this.destruido ||
        token !== this.cancelacionRastreo
      ) {
        return;
      }

      this.rastreando = true;

      this.actualizarVista();

      const id = await Geolocation.watchPosition(
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0,
          minimumUpdateInterval: 3000
        },
        (posicion, error) => {

          if (
            this.destruido ||
            !this.rastreando ||
            token !== this.cancelacionRastreo
          ) {
            return;
          }

          if (error) {
            this.procesarError(error);
            return;
          }

          if (!posicion) {
            return;
          }

          this.actualizarPosicion(
            posicion.coords.latitude,
            posicion.coords.longitude,
            posicion.coords.accuracy
          );

          console.log(
            'Rastreo actualizado:',
            posicion.coords
          );
        }
      );

      if (
        this.destruido ||
        token !== this.cancelacionRastreo
      ) {

        await Geolocation.clearWatch({ id });

        return;
      }

      this.watchId = id;

    } catch (error) {

      if (
        !this.destruido &&
        token === this.cancelacionRastreo
      ) {

        this.rastreando = false;

        this.procesarError(error);
      }

    } finally {

      this.iniciandoRastreo = false;

      if (!this.destruido) {
        this.actualizarVista();
      }
    }
  }

  // ==========================================
  // DETENER RASTREO GPS
  // ==========================================

  async detenerRastreo(): Promise<void> {

    this.cancelacionRastreo++;

    this.rastreando = false;

    const id = this.watchId;

    this.watchId = null;

    if (id !== null) {

      try {

        await Geolocation.clearWatch({ id });

        console.log('Rastreo detenido');

      } catch (error) {

        console.error(
          'Error al detener rastreo:',
          error
        );
      }
    }

    this.actualizarVista();
  }

  // ==========================================
  // INICIAR ACELERÓMETRO
  // ==========================================

  async iniciarAcelerometro(): Promise<void> {

    if (
      this.acelerometroActivo ||
      this.iniciandoAcelerometro ||
      this.destruido
    ) {
      return;
    }

    this.iniciandoAcelerometro = true;

    this.mensajeError = '';

    this.actualizarVista();

    try {

      // Evitar duplicar listeners
      if (this.listenerAcelerometro) {

        await this.listenerAcelerometro.remove();

        this.listenerAcelerometro = null;
      }

      // Solicitar permiso en dispositivos que lo requieran
      if (typeof DeviceMotionEvent !== 'undefined') {

        const dispositivo = DeviceMotionEvent as unknown as {
          requestPermission?: () => Promise<string>;
        };

        if (
          typeof dispositivo.requestPermission === 'function'
        ) {

          const permiso =
            await dispositivo.requestPermission();

          if (permiso !== 'granted') {
            throw new Error(
              'Permiso del acelerómetro denegado.'
            );
          }
        }
      }

      if (this.destruido) {
        return;
      }

      // Registrar listener del sensor
      const listener = await Motion.addListener(
        'accel',
        event => {

          if (
            this.destruido ||
            !this.acelerometroActivo
          ) {
            return;
          }

          const aceleracion =
            event.accelerationIncludingGravity;

          if (!aceleracion) {
            return;
          }

          const x = aceleracion.x ?? 0;
          const y = aceleracion.y ?? 0;
          const z = aceleracion.z ?? 0;

          // Actualizar valores X, Y y Z
          this.aceleracionX = Number(x.toFixed(2));
          this.aceleracionY = Number(y.toFixed(2));
          this.aceleracionZ = Number(z.toFixed(2));

          // Detectar movimientos bruscos
          const diferencia = Math.sqrt(
            (x - this.aceleracionAnterior.x) ** 2 +
            (y - this.aceleracionAnterior.y) ** 2 +
            (z - this.aceleracionAnterior.z) ** 2
          );

          this.movimientoDetectado =
            diferencia > 12;

          this.aceleracionAnterior = {
            x,
            y,
            z
          };

          this.actualizarVista();
        }
      );

      if (this.destruido) {

        await listener.remove();

        return;
      }

      this.listenerAcelerometro = listener;

      this.acelerometroActivo = true;

      console.log('Acelerómetro iniciado');

    } catch (error) {

      console.error(
        'Error del acelerómetro:',
        error
      );

      this.mensajeError =
        error instanceof Error
          ? error.message
          : 'No fue posible iniciar el acelerómetro.';

    } finally {

      this.iniciandoAcelerometro = false;

      this.actualizarVista();
    }
  }

  // ==========================================
  // DETENER ACELERÓMETRO
  // ==========================================

  async detenerAcelerometro(): Promise<void> {

    this.acelerometroActivo = false;

    const listener = this.listenerAcelerometro;

    this.listenerAcelerometro = null;

    if (listener) {

      try {

        await listener.remove();

        console.log('Acelerómetro detenido');

      } catch (error) {

        console.error(
          'Error al detener acelerómetro:',
          error
        );
      }
    }

    this.movimientoDetectado = false;

    this.actualizarVista();
  }

  // ==========================================
  // REINICIAR VALORES DEL ACELERÓMETRO
  // ==========================================

  reiniciarAcelerometro(): void {

    this.aceleracionX = 0;
    this.aceleracionY = 0;
    this.aceleracionZ = 0;

    this.movimientoDetectado = false;

    this.aceleracionAnterior = {
      x: 0,
      y: 0,
      z: 0
    };

    this.actualizarVista();
  }

  // ==========================================
  // CREAR O ACTUALIZAR MAPA LEAFLET
  // ==========================================

  private mostrarMapa(): void {

    if (
      this.latitud === null ||
      this.longitud === null ||
      this.destruido
    ) {
      return;
    }

    const contenedor =
      this.contenedorMapa?.nativeElement;

    if (!contenedor) {
      return;
    }

    const coordenadas: L.LatLngExpression = [
      this.latitud,
      this.longitud
    ];

    try {

      if (!this.mapa) {

        this.mapa = L.map(contenedor, {
          center: coordenadas,
          zoom: 16
        });

        L.tileLayer(
          'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
          {
            attribution:
              '&copy; OpenStreetMap contributors',
            maxZoom: 19
          }
        ).addTo(this.mapa);

        this.marcador = L.circleMarker(
          coordenadas,
          {
            radius: 9,
            color: '#121212',
            weight: 2,
            fillColor: '#d4af37',
            fillOpacity: 1
          }
        ).addTo(this.mapa);

        this.marcador.bindPopup(
          'Mi ubicación actual'
        );

        // Establecer barbería mediante pulsación prolongada
        this.mapa.on(
          'contextmenu',
          (evento: L.LeafletMouseEvent) => {

            this.establecerUbicacionBarberia(
              evento.latlng.lat,
              evento.latlng.lng
            );
          }
        );

      } else {

        this.mapa.setView(coordenadas, 16);

        this.marcador?.setLatLng(coordenadas);
      }

      // Dibujar o actualizar geofencing
      if (
        this.latitudBarberia !== null &&
        this.longitudBarberia !== null
      ) {

        const centro: L.LatLngExpression = [
          this.latitudBarberia,
          this.longitudBarberia
        ];

        if (!this.circuloGeofencing) {

          this.circuloGeofencing = L.circle(
            centro,
            {
              radius: this.radioGeofencing,
              color: '#d4af37',
              fillColor: '#d4af37',
              fillOpacity: 0.15
            }
          ).addTo(this.mapa);

          this.marcadorBarberia = L.circleMarker(
            centro,
            {
              radius: 7,
              color: '#ffffff',
              fillColor: '#121212',
              fillOpacity: 1
            }
          ).addTo(this.mapa);

          this.marcadorBarberia.bindPopup(
            'App Barber Shop'
          );

        } else {

          this.circuloGeofencing.setLatLng(centro);

          this.marcadorBarberia?.setLatLng(centro);
        }
      }

      this.temporizadorMapa = setTimeout(() => {

        if (!this.destruido) {
          this.mapa?.invalidateSize();
        }

      }, 250);

    } catch (error) {

      console.error(
        'Error al mostrar mapa:',
        error
      );

      this.mensajeError =
        'No fue posible mostrar el mapa. Comprueba Internet.';

      this.actualizarVista();
    }
  }

  // ==========================================
  // DETENER SERVICIOS AL SALIR DE LA PANTALLA
  // ==========================================

  ionViewWillLeave(): void {

    void this.detenerRastreo();

    void this.detenerAcelerometro();
  }

  // ==========================================
  // LIBERAR RECURSOS
  // ==========================================

  ngOnDestroy(): void {

    this.destruido = true;

    this.solicitudId++;

    this.cancelacionRastreo++;

    this.rastreando = false;

    this.acelerometroActivo = false;

    if (this.temporizadorMapa) {
      clearTimeout(this.temporizadorMapa);
    }

    // Liberar rastreo GPS
    if (this.watchId !== null) {

      const id = this.watchId;

      this.watchId = null;

      void Geolocation.clearWatch({ id })
        .catch(error => {

          console.error(
            'Error al limpiar rastreo:',
            error
          );
        });
    }

    // Liberar acelerómetro
    const listener = this.listenerAcelerometro;

    this.listenerAcelerometro = null;

    if (listener) {

      void listener.remove()
        .catch(error => {

          console.error(
            'Error al liberar acelerómetro:',
            error
          );
        });
    }

    // Liberar mapa
    this.mapa?.remove();

    this.mapa = null;

    this.marcador = null;

    this.circuloGeofencing = null;

    this.marcadorBarberia = null;
  }
}
