import { inject, Injectable } from '@angular/core';
import { from, mergeMap, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { ParkingApiClient, V1ParkingAreasGet200Response } from '@sw-code/urbo-backend-api';
import { ParkingMapper } from './parking.mapper';
import {
  GeolocationHelperService,
  Parking,
  ParkingAdapter,
  ParkingFeedItem,
  ParkingWithDistance,
} from '@sw-code/urbo-feature-parking';
import { DesignConfigService, MapIntegration, ModuleInfo } from '@sw-code/urbo-core';

@Injectable()
export class DefaultParkingAdapter implements ParkingAdapter {
  private readonly parkingApiClient = inject(ParkingApiClient);
  private readonly parkingMapper = inject(ParkingMapper);
  private readonly geolocationHelperService = inject(GeolocationHelperService);
  private readonly theme = inject(DesignConfigService);

  getParkingAreas(): Observable<Parking[]> {
    return this.parkingApiClient.v1ParkingAreasGet(0, 2000).pipe(
      take(1),
      map((response: V1ParkingAreasGet200Response) =>
        this.parkingMapper.mapToParking(response.content ?? []),
      ),
    );
  }

  getFavoriteParkingFeedables(favoriteIds: Set<string>): Observable<ParkingFeedItem[]> {
    return this.getParkingAreas().pipe(
      mergeMap((parkingAreas) =>
        from(
          (async () => {
            const favoriteParkingAreas = parkingAreas
              .filter((area) => favoriteIds.has(area.id))
              .map((area) => new ParkingWithDistance(area));

            await this.geolocationHelperService.calculateDistancesForParkingAreas(
              favoriteParkingAreas,
            );

            return favoriteParkingAreas.map(
              this.parkingMapper.parkingToFeedItem.bind(this.parkingMapper),
            );
          })(),
        ),
      ),
    );
  }

  getParkingAreaById(id: string): Observable<Parking> {
    return this.parkingApiClient.v1ParkingAreasIdGet(id).pipe(
      take(1),
      map((response) => this.parkingMapper.transformParkingAreaResponseToParking(response)),
    );
  }

  getParkingPois(moduleInfo: ModuleInfo): Observable<MapIntegration> {
    return this.parkingApiClient.v1ParkingAreasGet(0, 2000).pipe(
      take(1),
      map((response: V1ParkingAreasGet200Response) => {
        const parkingAreas = this.parkingMapper.mapToParking(response.content ?? []);
        return {
          category: Parking.createCategory(moduleInfo, {
            light: this.theme.getThemes().light?.colors?.accent?.teal ?? '#000',
            dark: this.theme.getThemes().dark?.colors?.accent?.teal ?? '#FFF',
          }),
          poi: parkingAreas.map((parking) =>
            Parking.createPoi(parking, moduleInfo, this.theme.getColors()),
          ),
        };
      }),
    );
  }
}
