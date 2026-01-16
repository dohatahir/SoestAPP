import {
  Component,
  DestroyRef,
  EventEmitter,
  inject,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import {
  BehaviorSubject,
  combineLatest,
  filter,
  firstValueFrom,
  from,
  map,
  Observable,
  switchMap,
  take,
} from 'rxjs';
import { AsyncPipe } from '@angular/common';
import { Feature, FeatureCollection, Geometry } from 'geojson';
import { Properties } from '../../models/feature.model';
import { MapGeoJSONFeature, MapMouseEvent } from 'maplibre-gl';
import { FUNFAIR_CONFIG } from '../../funfair-tokens';
import { DataService } from '../../services/geojson-data.service';
import { FunfairMapService } from '../../services/funfair-map.service';
import { PluginListenerHandle } from '@capacitor/core';
import { FunfairIconService } from '../../services/funfair-icon.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Network } from '@capacitor/network';
import { EventData, GeoJSONSourceComponent, LayerComponent } from '@maplibre/ngx-maplibre-gl';
import {
  GeolocationService,
  MapDeeplinkService,
  MapInteractionService,
  MapNavigationService,
  MapService,
  ModalBreakpointService,
  NavService,
  PoiWithDistance,
  SimplifiedPermissionState,
  StorageKeyType,
  StorageService,
} from '@sw-code/urbo-core';
import { FunfairCategory, PredefinedCategory } from '../../models/funfair-category.model';
import { FunfairCategoryService } from '../../services/funfair-category.service';
import { FunfairMapDetailsPageComponent } from '../funfair-map-details/funfair-map-details-page.component';
import { getNameKeyFromCategoryName } from '../../shared/funfair-group-util';
import { FunfairBookmarkService } from '../../services/funfair-bookmark.service';

@Component({
  selector: 'lib-funfair-map-core',
  templateUrl: './funfair-map-core.component.html',
  imports: [GeoJSONSourceComponent, LayerComponent, AsyncPipe],
})
export class FunfairMapCoreComponent implements OnInit, OnDestroy {
  @Output() showCenterButtonChange = new EventEmitter<boolean>();
  filteredGeoJSON$: Observable<FeatureCollection<Geometry, Properties>>;
  filteredCentroidGeoJSON$?: Observable<FeatureCollection<Geometry, Properties>>;
  favoritesGeoJSON$: Observable<FeatureCollection<Geometry, Properties>>;
  hasDisabledIcons = false;
  usingCurrentLocation = false;
  funfairItems: PoiWithDistance[] = [];
  selectedCategoryNameKey = '';
  selectedCategoryIds: string[] = [];

  private readonly selectedCategoryIds$ = new BehaviorSubject<string[]>([]);

  private funfairCategory: FunfairCategory = PredefinedCategory.all;
  protected funfairConfig = inject(FUNFAIR_CONFIG);
  private readonly dataService = inject(DataService);
  private readonly funFairMapService = inject(FunfairMapService);
  private readonly mapService = inject(MapService);
  private readonly destroyRef = inject(DestroyRef);
  private networkListener!: PluginListenerHandle;
  private readonly networkStatus$ = new BehaviorSubject<boolean>(true);
  private readonly funfairMapIconService = inject(FunfairIconService);
  private readonly categoryService = inject(FunfairCategoryService);
  private readonly navService = inject(NavService);
  private readonly geolocationService = inject(GeolocationService);
  private readonly funfairBookmarkService = inject(FunfairBookmarkService);
  private readonly storageService = inject(StorageService);
  private readonly mapInteractionService = inject(MapInteractionService);
  private readonly mapNavigationService = inject(MapNavigationService);
  private readonly mapDeeplinkService = inject(MapDeeplinkService);
  private readonly modalBreakpointService = inject(ModalBreakpointService);

  private readonly filterEnabled$ = this.categoryService.filterEnabled$;
  private readonly searchTerm$ = this.mapNavigationService.debouncedSearchQuery$.pipe(
    map((term) => (term ?? '').toLowerCase().trim()),
  );

  constructor() {
    this.filteredGeoJSON$ = this.filterByIds(this.dataService.getFilteredGeoJSON());
    this.favoritesGeoJSON$ = this.filterByIds(this.dataService.getFavoritesGeoJSON());
  }

  async ngOnInit(): Promise<void> {
    void this.loadSelectedIdsFromStorage();
    this.handleMapLoad();
    this.setSelectedCategory(this.funfairCategory);

    this.initIconsLoadedSubscription();
    this.initFilteringAndHighlighting();
    this.subscribeToToggleModal();
    await this.dataService.loadGeoJSON();

    await this.initNetworkMonitoring();
    this.initFilterInteractionReload();
    this.initDeepLinkHandler();
    this.initResetMapViewHandler();
  }

  ngOnDestroy(): void {
    void this.networkListener?.remove();
    this.funFairMapService.clearMapInstance();
  }

  private initIconsLoadedSubscription(): void {
    this.funfairMapIconService.iconsLoaded$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((iconsLoaded) => {
        if (iconsLoaded) {
          this.filteredCentroidGeoJSON$ = this.filterByIds(
            this.dataService.getFilteredCentroidGeoJSON(),
          );
        }
      });
  }

  private initFilteringAndHighlighting(): void {
    combineLatest([
      this.dataService.getFilteredGeoJSON(),
      this.selectedCategoryIds$,
      this.searchTerm$,
      this.filterEnabled$,
    ])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(async ([fc, ids, term, filterEnabled]) => {
        if (!filterEnabled) {
          await this.funFairMapService.setHighlighting(null, null);
          return;
        }

        const feats = fc?.features ?? [];
        const getId = (f: Feature): string => {
          const propId = f.properties?.['id'] as string | number | undefined;
          const featId = f.id as string | number | undefined;
          return String(propId ?? featId ?? '');
        };

        const getCategory = (f: Feature): string => {
          return String((f.properties?.['category'] as string | undefined) ?? '');
        };

        const searchTerm = (term ?? '').trim().toLowerCase();

        if (searchTerm) {
          const selectedIds = Array.from(
            new Set(
              feats
                .filter((f) => {
                  const properties = f.properties ?? {};
                  const name = String(properties['name'] ?? '').toLowerCase();
                  const category = String(properties['category'] ?? '').toLowerCase();
                  const standNr = String(
                    properties['Stand_Nr'] ?? properties['stand_nr'] ?? '',
                  ).toLowerCase();
                  return (
                    name.includes(searchTerm) ||
                    category.includes(searchTerm) ||
                    standNr.includes(searchTerm)
                  );
                })
                .map(getId)
                .filter(Boolean),
            ),
          );

          await this.funFairMapService.setHighlighting(null, selectedIds.length ? selectedIds : []);
          return;
        }

        if (ids && ids.length > 0) {
          const idSet = new Set(ids.map(String));
          const selectedIds = Array.from(
            new Set(
              feats
                .filter((feature) => idSet.has(getCategory(feature)))
                .map(getId)
                .filter(Boolean),
            ),
          );
          await this.funFairMapService.setHighlighting(null, selectedIds);
          return;
        }

        await this.funFairMapService.setHighlighting(null, null);
      });
  }

  private async initNetworkMonitoring(): Promise<void> {
    const connectionStatus = await Network.getStatus();
    this.networkStatus$.next(connectionStatus.connected);

    this.networkListener = await Network.addListener('networkStatusChange', (status) => {
      this.networkStatus$.next(status.connected);
    });
  }

  private initFilterInteractionReload(): void {
    this.mapInteractionService.filterInteracted
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(async () => {
        await this.loadSelectedIdsFromStorage();
      });
  }

  private initDeepLinkHandler(): void {
    this.mapDeeplinkService
      .getSpecialModeDeepLink()
      .pipe(
        filter((data) => !!data),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(async (deepLinkData) => {
        await this.onClickFeature({
          features: [
            {
              properties: {
                id: deepLinkData.poiId,
                category: deepLinkData.categoryName,
              },
            },
          ],
        } as unknown as (MapMouseEvent & EventData) & { features?: MapGeoJSONFeature[] });
      });
  }

  private initResetMapViewHandler(): void {
    this.mapInteractionService.resetMapView
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(async () => {
        await this.funFairMapService.setHighlighting(null, null);
      });
  }

  handleMapLoad(): void {
    try {
      const map = this.mapService.getMap();
      if (!map) {
        this.mapService.onMapReady.pipe(take(1)).subscribe(() => {
          void this.funFairMapService.setMapInstance(this.mapService.getMap());
        });
      } else {
        void this.funFairMapService.setMapInstance(map);
      }
    } catch (error) {
      console.warn('Map not ready yet.', error);
    }
  }

  private filterByIds(
    source$: Observable<FeatureCollection<Geometry, Properties>>,
  ): Observable<FeatureCollection<Geometry, Properties>> {
    return source$;
  }

  private setSelectedCategory(category: FunfairCategory): void {
    this.funfairCategory = category;
    this.dataService.setSelectedCategories(category);
  }

  getPoisWithDistance(selectedPoiId?: string): void {
    const currentLocation$ = from(this.getCurrentLocation());

    if (selectedPoiId) {
      currentLocation$
        .pipe(
          switchMap((locaction) =>
            this.funFairMapService.getPoiWithDistanceById(selectedPoiId, locaction),
          ),
          filter(
            (poiWithDistance: PoiWithDistance | null): poiWithDistance is PoiWithDistance =>
              !!poiWithDistance,
          ),
          take(1),
        )
        .subscribe(async (poiWithDistance) => {
          this.funfairItems = [poiWithDistance];
          await this.navService.pushPage(
            FunfairMapDetailsPageComponent,
            {
              poiWithDistance: this.funfairItems[0],
              poiId: this.funfairItems[0].poi.id,
              expandModal: true,
            },
            { animated: true },
          );
        });
    }
  }

  private async getCurrentLocation(): Promise<{ lat: number; long: number } | null> {
    const permissionState = await firstValueFrom(
      this.geolocationService.permissionState$.pipe(take(1)),
    );

    if (permissionState === SimplifiedPermissionState.granted) {
      this.usingCurrentLocation = true;

      return await firstValueFrom(
        this.geolocationService.currentLocation$.pipe(
          filter((location) => !!location),
          take(1),
        ),
      );
    } else {
      this.usingCurrentLocation = false;

      const center = this.mapService.getCurrentCenter();
      if (center) {
        return center;
      }
      return null;
    }
  }

  async onClickFeature(
    event: (MapMouseEvent & EventData) & { features?: MapGeoJSONFeature[] },
  ): Promise<void> {
    const clickedFeature = event.features?.[0];
    if (!clickedFeature) {
      return;
    }

    const props = (clickedFeature.properties ?? {}) as unknown as Properties;

    const featureId = String(props['id']);
    const categoryName = String((props['category'] as string) ?? PredefinedCategory.all);

    const isFromBookmark = this.funfairBookmarkService
      .getBookmarkedPOIs()
      .some((b) => b.id?.toString() === featureId);

    const effectiveCategoryName = isFromBookmark ? PredefinedCategory.favorites : categoryName;

    const effectiveCategoryNameKey = isFromBookmark
      ? 'feature_funfair.map.category_list.categories.favorites'
      : getNameKeyFromCategoryName(categoryName);

    this.getPoisWithDistance(featureId);

    if (this.selectedCategory !== effectiveCategoryName) {
      this.selectedCategoryNameKey = effectiveCategoryNameKey;
      this.setSelectedCategory(effectiveCategoryName);
    }

    await this.funFairMapService.setHighlighting(effectiveCategoryName, featureId);
  }

  get selectedCategory(): FunfairCategory {
    return this.funfairCategory;
  }

  private async loadSelectedIdsFromStorage(): Promise<void> {
    const saved = await this.storageService.getObject<string[]>(StorageKeyType.SPECIAL_MAP);

    if (saved === null) {
      this.selectedCategoryIds = this.dataService.getAllSourceCategories();
      this.selectedCategoryIds$.next(this.selectedCategoryIds);
      await this.storageService.set(StorageKeyType.SPECIAL_MAP, this.selectedCategoryIds);
    } else if (Array.isArray(saved)) {
      this.selectedCategoryIds = saved.filter((id) => id.length > 0);
      this.selectedCategoryIds$.next(this.selectedCategoryIds);
    } else {
      this.selectedCategoryIds = [];
      this.selectedCategoryIds$.next([]);
    }
  }

  async flyToCenter() {
    await this.mapInteractionService.flyToCenter({
      lat: this.funfairConfig.map.center[1],
      lon: this.funfairConfig.map.center[0],
    });
  }

  private subscribeToToggleModal() {
    this.modalBreakpointService.isModalToggled$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(async () => {
        await this.flyToCenter();
      });
  }
}
