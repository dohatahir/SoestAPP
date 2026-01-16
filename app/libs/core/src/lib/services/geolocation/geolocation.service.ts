import { inject, Injectable } from '@angular/core';
import { CallbackID, Geolocation } from '@capacitor/geolocation';
import { BehaviorSubject, Observable, ReplaySubject } from 'rxjs';
import { PermissionState } from '@capacitor/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SimplifiedPermissionState } from '../../enums/simplified-permission-state.enum';
import { AlertService } from '../alert.service';
import { GeolocationAdapter } from './geolocation.adapter';
import { DeviceService } from '../device/device.service';
import { GeoLocation } from './geolocation.model';

@Injectable({ providedIn: 'root' })
export class GeolocationService {
  isNative: boolean;
  permissionState$: Observable<SimplifiedPermissionState>;
  currentLocation$: Observable<{ lat: number; long: number } | null>;
  private readonly permissionStateSubject = new BehaviorSubject<SimplifiedPermissionState>(
    SimplifiedPermissionState.denied,
  );
  private readonly currentLocationSubject = new ReplaySubject<{
    lat: number;
    long: number;
  } | null>(1);
  private readonly deviceService = inject(DeviceService);
  private readonly geolocationAdapter = inject(GeolocationAdapter);
  private readonly alertService = inject(AlertService);
  private watchId: CallbackID | null = null;

  constructor() {
    this.isNative = DeviceService.isNativePlatform();
    this.permissionState$ = this.permissionStateSubject.asObservable();
    this.currentLocation$ = this.currentLocationSubject.asObservable();
    this.permissionState$.pipe(takeUntilDestroyed()).subscribe(async (permission) => {
      if (permission === SimplifiedPermissionState.granted) {
        await this.fetchCurrentPositionOnce();
      } else if (permission === SimplifiedPermissionState.denied) {
        await this.stopWatchingLocation();
        this.currentLocationSubject.next(null);
      }
    });
  }

  async initializePermissionStatus(): Promise<void> {
    if (this.isNative) {
      const permission = await this.geolocationAdapter.checkPermissions();
      this.permissionStateSubject.next(permission);
      if (permission === SimplifiedPermissionState.granted) {
        await this.startWatchingLocation();
      }
    } else {
      this.permissionStateSubject.next(SimplifiedPermissionState.denied);
    }
  }

  public async requestPermissions(): Promise<void> {
    if (!this.isNative) {
      this.permissionStateSubject.next(SimplifiedPermissionState.denied);
      return;
    }

    try {
      const permissions = await this.geolocationAdapter.checkPermissions();

      if (permissions === SimplifiedPermissionState.granted) {
        this.permissionStateSubject.next(SimplifiedPermissionState.granted);
      } else if (permissions === SimplifiedPermissionState.denied) {
        this.permissionStateSubject.next(SimplifiedPermissionState.denied);
        await this.alertService.showLocationPermissionAlert();
      } else {
        const permissionsRequest = await this.geolocationAdapter.requestPermissions();
        this.permissionStateSubject.next(permissionsRequest);
      }
    } catch (error) {
      console.error('Error requesting permissions', error);
      this.permissionStateSubject.next(SimplifiedPermissionState.denied);
      await this.alertService.presentAlert(
        'permissions.location.header',
        'permissions.location.message',
        undefined,
        'permissions.location.confirm',
      );
    }
  }

  public async getCurrentLocation(): Promise<{
    lat: number;
    long: number;
  } | null> {
    if (
      !this.isNative ||
      this.permissionStateSubject.getValue() !== SimplifiedPermissionState.granted
    ) {
      return null;
    }

    try {
      const position = await this.getPositionWithTimeout(3000);
      const mappedPosition = {
        lat: position.latitude,
        long: position.longitude,
      };
      this.currentLocationSubject.next(mappedPosition);
      return mappedPosition;
    } catch (error: unknown) {
      console.error('Error getting location or GPS is off', error);

      if (this.isGeolocationError(error) && error.code === 1) {
        this.permissionStateSubject.next(SimplifiedPermissionState.denied);
      }
      return null;
    }
  }

  public async calculateDistance(coordinates: { lat: number; long: number }): Promise<number> {
    const currentPosition = await this.getCurrentLocation();
    if (!currentPosition) {
      throw new Error('Current location is not available.');
    }
    const currentGeoLocation = new GeoLocation(currentPosition.lat, currentPosition.long);
    const otherGeoLocation = new GeoLocation(coordinates.lat, coordinates.long);
    return currentGeoLocation.distanceTo(otherGeoLocation);
  }

  async stopWatchingLocation() {
    if (this.watchId) {
      await Geolocation.clearWatch({ id: this.watchId });
      this.watchId = null;
    }
  }

  async startWatchingLocation() {
    if (
      !this.isNative ||
      this.watchId ||
      this.permissionStateSubject.getValue() !== SimplifiedPermissionState.granted
    ) {
      return;
    }

    this.watchId = await this.geolocationAdapter.watchPosition({}, (position, err) => {
      if (err) {
        console.error('Error watching location', err);
        return;
      }

      if (position) {
        this.currentLocationSubject.next({
          lat: position.coords.latitude,
          long: position.coords.longitude,
        });
      }
    });
  }

  private translatePermissionState(capacitorState: PermissionState): SimplifiedPermissionState {
    if (capacitorState === 'granted') {
      return SimplifiedPermissionState.granted;
    } else {
      return SimplifiedPermissionState.denied;
    }
  }

  private async fetchCurrentPositionOnce(): Promise<void> {
    if (
      !this.isNative ||
      this.permissionStateSubject.getValue() === SimplifiedPermissionState.denied
    ) {
      return;
    }

    try {
      const position = await this.geolocationAdapter.getCurrentPosition();
      const mappedPosition = {
        lat: position.latitude,
        long: position.longitude,
      };
      this.currentLocationSubject.next(mappedPosition);
    } catch (error: unknown) {
      console.error('Error fetching current position', error);

      if (this.isGeolocationError(error) && error.code === 1) {
        this.permissionStateSubject.next(SimplifiedPermissionState.denied);
      }
      this.currentLocationSubject.next(null);
    }
  }

  private async getPositionWithTimeout(timeoutMs: number): Promise<GeoLocation> {
    const timeoutPromise = new Promise<GeoLocation>((_, reject) =>
      setTimeout(() => reject(new Error('Timeout')), timeoutMs),
    );

    try {
      return await Promise.race([this.geolocationAdapter.getCurrentPosition(), timeoutPromise]);
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : String(error));
    }
  }

  private isGeolocationError(err: unknown): err is GeolocationPositionError {
    return (
      typeof err === 'object' &&
      err !== null &&
      'code' in err && // property exists
      typeof (err as { code: unknown }).code === 'number'
    );
  }
}
