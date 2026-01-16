import { Injectable } from '@angular/core';
import { GeoLocation } from './geolocation.model';
import { Geolocation } from '@capacitor/geolocation';
import { SimplifiedPermissionState } from '../../enums/simplified-permission-state.enum';
import {
  CallbackID,
  PermissionStatus,
  PositionOptions,
  WatchPositionCallback,
} from '@capacitor/geolocation/dist/esm/definitions';

@Injectable({ providedIn: 'root' })
export class GeolocationAdapter {
  async getCurrentPosition(): Promise<GeoLocation> {
    const position = await Geolocation.getCurrentPosition();
    return new GeoLocation(position.coords.latitude, position.coords.longitude);
  }

  async checkPermissions(): Promise<SimplifiedPermissionState> {
    const permissions = await Geolocation.checkPermissions();
    return this.toSimplifiedPermissionState(permissions);
  }

  async watchPosition(
    options: PositionOptions,
    callback: WatchPositionCallback,
  ): Promise<CallbackID> {
    return await Geolocation.watchPosition(options, callback);
  }

  async requestPermissions(): Promise<SimplifiedPermissionState> {
    const permission = await Geolocation.requestPermissions();
    return this.toSimplifiedPermissionState(permission);
  }

  private toSimplifiedPermissionState(
    permissionStatus: PermissionStatus,
  ): SimplifiedPermissionState {
    switch (permissionStatus.location) {
      case 'granted':
        return SimplifiedPermissionState.granted;
      case 'denied':
        return SimplifiedPermissionState.denied;
      default:
        return SimplifiedPermissionState.unknown;
    }
  }
}
