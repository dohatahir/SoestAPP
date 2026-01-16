import { inject, Injectable } from '@angular/core';
import {
  catchError,
  forkJoin,
  from,
  map,
  mergeMap,
  Observable,
  of,
  reduce,
  shareReplay,
  switchMap,
  take,
  toArray,
} from 'rxjs';
import { filter } from 'rxjs/operators';
import { getDistance } from 'geolib';
import { Category } from '../../models/category.model';
import { FeedItem } from '../../models/feed-item.model';
import { ModuleRegistryService } from '../module-registry/module-registry.service';
import { CoreAdapter } from '../../core.adapter';
import { Poi, PoiWithDistance } from '../../models/poi.model';
import { GeolocationService } from '../geolocation/geolocation.service';
import { SimplifiedPermissionState } from '../../enums/simplified-permission-state.enum';
import { MapIntegration } from '../../interfaces/feature-module.interface';

@Injectable()
export class PoiService {
  private readonly coreAdapter = inject(CoreAdapter);
  private readonly moduleRegistryService = inject(ModuleRegistryService);
  private readonly geolocationService = inject(GeolocationService);
  private cachedCategories$?: Observable<Category[]>;

  searchPois(searchTerm: string, page?: number, size?: number): Observable<FeedItem[]> {
    return this.coreAdapter.getBySearchRequest({ q: searchTerm, page: page, hitsPerPage: size });
  }

  getPoiById(id: string): Observable<PoiWithDistance> {
    return this.coreAdapter
      .getPoiById(id)
      .pipe(switchMap((poi) => this.addDistanceIfPermitted(poi)));
  }

  private addDistanceIfPermitted(poi: Poi): Observable<PoiWithDistance> {
    return this.geolocationService.permissionState$.pipe(
      take(1),
      switchMap((permissionState) => {
        if (permissionState === SimplifiedPermissionState.granted) {
          return this.geolocationService.currentLocation$.pipe(
            take(1),
            map((currentLocation) => {
              if (currentLocation) {
                return this.calculatePoiDistance(poi, currentLocation);
              }
              return new PoiWithDistance(poi);
            }),
          );
        }
        return from([new PoiWithDistance(poi)]);
      }),
    );
  }

  getAllCategories(): Observable<Category[]> {
    this.cachedCategories$ ??= forkJoin({
      apiCategories: this.getCategories(),
      moduleCategories: this.getCategoriesFromModules(),
    }).pipe(
      map(({ apiCategories, moduleCategories }) =>
        [...apiCategories, ...moduleCategories].filter(
          (category) => category.groupCategory !== undefined,
        ),
      ),
      catchError(() => of([])),
      shareReplay({ bufferSize: 1, refCount: true }),
    );

    return this.cachedCategories$;
  }

  getAllPois(): Observable<Poi[]> {
    return this.getAllCategories().pipe(
      switchMap((categories) => this.fetchPoisForCategories(categories)),
    );
  }

  getPois(categoryIds: string[]): Observable<Poi[]> {
    return this.coreAdapter.getPois(categoryIds);
  }

  getPoisWithDistance(
    categoryIds: string[],
    currentLocation?: {
      lat: number;
      long: number;
    },
  ): Observable<PoiWithDistance[]> {
    return this.getPois(categoryIds).pipe(
      mergeMap((pois) => from(pois)),
      map((poi) => this.calculatePoiDistance(poi, currentLocation)),
      toArray(),
      map((poisWithDistance) => poisWithDistance.filter(Boolean)),
      map((poisWithDistance) =>
        [...poisWithDistance].sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity)),
      ),
    );
  }

  getCategories(): Observable<Category[]> {
    return this.coreAdapter.getPoiCategories();
  }

  getPoisFromModules(): Observable<Poi[]> {
    return from(this.moduleRegistryService.getFeatureModules()).pipe(
      mergeMap((module) => {
        if (module.registerMap) {
          return module.registerMap().pipe(
            map((integration) => integration.poi),
            catchError(() => of([])),
          );
        }
        return of([]);
      }),
      reduce((allPois, modulePois) => [...allPois, ...modulePois], [] as Poi[]),
    );
  }

  getMapIntegrationsFromModules(): Observable<MapIntegration[]> {
    return from(this.moduleRegistryService.getFeatureModules()).pipe(
      mergeMap((module) => {
        const streams: Observable<MapIntegration | null>[] = [];

        if (module.registerMap) {
          streams.push(module.registerMap().pipe(catchError(() => of(null))));
        }

        return streams.length ? forkJoin(streams) : of<[null]>([null]);
      }),
      mergeMap((arr) => from(arr)),
      filter((integration): integration is MapIntegration => integration !== null),
      toArray(),
    );
  }

  calculatePoiDistance(poi: Poi, currentLocation?: { lat: number; long: number }): PoiWithDistance {
    const distance = currentLocation
      ? getDistance(
          { latitude: currentLocation.lat, longitude: currentLocation.long },
          {
            latitude: poi.location.coordinates.latitude,
            longitude: poi.location.coordinates.longitude,
          },
        )
      : undefined;

    return new PoiWithDistance(poi, distance);
  }

  private fetchPoisForCategories(categories: Category[]): Observable<Poi[]> {
    const categoryIds = categories.filter((cat) => cat.source === 'API').map((cat) => cat.id);

    return forkJoin({
      apiPois: this.getPois(categoryIds),
      modulePois: this.getPoisFromModules(),
    }).pipe(map(({ apiPois, modulePois }) => [...apiPois, ...modulePois]));
  }

  private getCategoriesFromModules(): Observable<Category[]> {
    return from(this.moduleRegistryService.getFeatureModules()).pipe(
      filter((module) => module.registerMap !== undefined),
      mergeMap((module) => {
        if (module.registerMap) {
          return module.registerMap().pipe(
            map((integration) => integration.category),
            catchError(() => of(null)),
          );
        }
        return of(null);
      }),
      filter((category): category is Category => category !== null),
      toArray(),
    );
  }
}
