import { inject, Injectable } from '@angular/core';
import { firstValueFrom, take } from 'rxjs';
import { GeolocationService, SimplifiedPermissionState } from '@sw-code/urbo-core';
import { ParkingWithDistance } from '../models/parking.model';
import { getDistance } from 'geolib';

@Injectable({
  providedIn: 'root',
})
export class GeolocationHelperService {
  private readonly geolocationService = inject(GeolocationService);

  async calculateDistancesForParkingAreas(parkingAreas: ParkingWithDistance[]): Promise<void> {
    const permissionState = await this.getLocationPermissionState();
    if (permissionState === SimplifiedPermissionState.granted) {
      const currentLocation = await firstValueFrom(
        this.geolocationService.currentLocation$.pipe(take(1)),
      );
      if (currentLocation) {
        parkingAreas.forEach((parkingArea) => {
          this.calculateDistanceIfPermitted(parkingArea, currentLocation);
        });
      }
    }
  }

  calculateDistanceIfPermitted(
    parking: ParkingWithDistance,
    currentLocation: {
      lat: number;
      long: number;
    },
  ): ParkingWithDistance {
    if (currentLocation && parking.area.coordinates.lat && parking.area.coordinates.long) {
      parking.distance = getDistance(
        { latitude: currentLocation.lat, longitude: currentLocation.long },
        {
          latitude: parking.area.coordinates.lat,
          longitude: parking.area.coordinates.long,
        },
      );
    }
    return parking;
  }

  async getLocationPermissionState(): Promise<SimplifiedPermissionState> {
    return await firstValueFrom(this.geolocationService.permissionState$.pipe(take(1)));
  }
}
