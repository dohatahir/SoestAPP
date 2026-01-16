import { AsyncPipe, NgClass, NgComponentOutlet } from '@angular/common';
import { Component, DestroyRef, inject, OnInit, Type } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { PluginListenerHandle } from '@capacitor/core';
import { Network } from '@capacitor/network';
import {
  IonCol,
  IonContent,
  IonRow,
  ModalController,
  Platform,
  ViewDidEnter,
  ViewWillEnter,
  ViewWillLeave,
} from '@ionic/angular/standalone';
import { TranslocoDirective } from '@jsverse/transloco';
import {
  ControlComponent,
  EventData,
  GeoJSONSourceComponent,
  GeolocateControlDirective,
  LayerComponent,
  MapComponent,
  NavigationControlDirective,
} from '@maplibre/ngx-maplibre-gl';
import {
  Category,
  ConnectivityService,
  CORE_MODULE_CONFIG,
  DesignConfigService,
  FeatureModule,
  FeedItem,
  GroupCategory,
  MAP_STYLE_URL,
  MapDeeplinkService,
  MapIconService,
  MapInteractionService,
  MapMode,
  MapNavigationService,
  MapService,
  ModalBreakpointService,
  ModuleRegistryService,
  NavService,
  PageType,
  Poi,
  PoiFeatureProps,
  PoiService,
  StorageKeyType,
  StorageService,
  TabRefreshService,
  TabType,
  TranslationService,
} from '@sw-code/urbo-core';
import { ConnectivityErrorCardComponent, IconFontSize } from '@sw-code/urbo-ui';
import {
  GeoJSONSource,
  MapGeoJSONFeature,
  Map as MapLibreMap,
  MapMouseEvent,
  StyleSpecification,
} from 'maplibre-gl';
import {
  BehaviorSubject,
  catchError,
  combineLatest,
  distinctUntilChanged,
  filter,
  firstValueFrom,
  forkJoin,
  map,
  Observable,
  of,
  skip,
  Subscription,
  take,
  throwError,
} from 'rxjs';
import { environment } from '../../../environments/environment';
import { MapBaseFilterComponent } from './components/base-filter/map-base-filter.component';
import { CategoryFilterComponent } from './components/category-filter/category-filter.component';
import { CenterInfoCardComponent } from './components/center-info-card/center-info-card.component';
import { MapDetailsPageComponent } from './map-details/map-details-page.component';
import { updateMapStyleWithTiles } from './map-tile-utils';
import { PoiListPageComponent } from './poi-list/poi-list-page.component';
import { SearchPageComponent } from './search/search-page.component';

function asComponent<T = unknown>(c: unknown): Type<T> {
  return c as Type<T>;
}

type ClusterClickEvent = (MapMouseEvent & EventData) & {
  features?: MapGeoJSONFeature[];
};

@Component({
  selector: 'app-map',
  templateUrl: './map-page.component.html',
  styleUrls: ['./map-page.component.scss'],
  standalone: true,
  imports: [
    IonContent,
    NgClass,
    IonRow,
    TranslocoDirective,
    IonCol,
    ConnectivityErrorCardComponent,
    MapComponent,
    GeoJSONSourceComponent,
    LayerComponent,
    ControlComponent,
    GeolocateControlDirective,
    CenterInfoCardComponent,
    NavigationControlDirective,
    NgComponentOutlet,
    AsyncPipe,
  ],
})
export class MapPageComponent implements OnInit, ViewWillLeave, ViewDidEnter, ViewWillEnter {
  categories: Category[] = [];
  selectedCategory: Category | null = null;
  selectedCategories: PageType[] = [];
  selectedCategoryId = '';
  selectedCategoryName = '';
  selectedCategoryDetailsId = '';
  selectedCategoryIds: string[] = [];
  selectedPageType: PageType = PageType.filterList;
  isModalOpen = false;
  isActive = false;
  isConnected = true;
  showCenterButton = false;
  controlPosition: 'top-right' | 'bottom-right' = 'top-right';

  groupedPoisGeoJson: Record<string, GeoJSON.FeatureCollection<GeoJSON.Geometry>> = {};
  private readonly categoryToGroup = new Map<string, string>();
  groupedCategories: { group: GroupCategory; categories: Category[] }[] = [];

  protected readonly emptyFeatureCollection: GeoJSON.FeatureCollection<GeoJSON.Geometry> = {
    type: 'FeatureCollection',
    features: [],
  };

  private readonly poiService = inject(PoiService);
  private readonly mapService = inject(MapService);
  private readonly translationService = inject(TranslationService);
  private readonly mapInteractionService = inject(MapInteractionService);
  private readonly modalController = inject(ModalController);
  private readonly connectivityService = inject(ConnectivityService);
  private readonly refreshService = inject(TabRefreshService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly mapNavigationService = inject(MapNavigationService);
  private readonly router = inject(Router);
  private readonly theme = inject(DesignConfigService);
  private readonly storageService = inject(StorageService);
  private readonly moduleRegistryService = inject(ModuleRegistryService);
  private readonly mapIconService = inject(MapIconService);
  private readonly mapDeeplinkService = inject(MapDeeplinkService);
  private readonly route = inject(ActivatedRoute);
  private readonly platform = inject(Platform);
  private readonly modalBreakpointService: ModalBreakpointService = inject(ModalBreakpointService);
  private readonly navService = inject(NavService);

  protected readonly config = inject(CORE_MODULE_CONFIG);
  protected readonly mapStyleUrl = inject(MAP_STYLE_URL);

  private previousShouldShowButton: boolean | null = null;
  private allPois: Poi[] = [];
  private modulePois: Poi[] = [];
  private hardcodedCategoryPois: Poi[] = [];
  private searchTerm = '';
  private readonly wasteCategoryId = '26bad60f-445b-40f4-b5da-addc877247d8';
  private lastMapEvent: {
    categoryId: string;
    categoryDetailsId: string;
    selectedCategories: PageType[];
    pageType: PageType;
    categoryName: string;
    triggeredPoiViewByList: boolean;
    selectedCategoryIds?: string[];
  } | null = null;
  private modalRef?: HTMLIonModalElement;
  private backButtonSub?: Subscription;
  private readonly breakPoints = { closed: 0.2, collapsed: 0.4, expanded: 1 };
  private modules: FeatureModule<FeedItem | null>[] = [];
  private networkListener!: PluginListenerHandle;
  private readonly networkStatus$ = new BehaviorSubject<boolean>(true);
  private deepLinkParamsConsumed = false;
  private filterEnabled = true;
  private clickBusy = false;

  mode: MapMode = 'normal';
  isModalExpanded = false;
  map?: MapLibreMap;

  mapStyle: StyleSpecification | string = this.mapStyleUrl;

  regularPoisGeoJson: GeoJSON.FeatureCollection<GeoJSON.Geometry> = {
    type: 'FeatureCollection',
    features: [],
  };

  simplePoisGeoJson: GeoJSON.FeatureCollection<GeoJSON.Geometry> = {
    type: 'FeatureCollection',
    features: [],
  };

  private interactiveLayerIds: string[] = [];

  async ngOnInit() {
    this.mapIconService.setupIconHandling();
    await this.initializeNetwork();
    await this.initializeComponent();

    await this.setMapMode(this.mapInteractionService.getMode());

    this.subscribeToMode();
    this.subscribeToResetMapView();
    this.subscribeToFilterEnabled();
    this.subscribeToToggleModal();
    await this.loadSelectedIdsFromStorage();
    this.setupHardwareBackButton();
  }

  async ionViewWillLeave() {
    this.isActive = false;
    this.backButtonSub?.unsubscribe();
    this.mapNavigationService.setSearchQuery('');

    await this.resetCategories();
    await this.navigateModalToCategoryFilter();

    await this.closeFilterModal();
    await this.removeNetworkListener();
    this.deepLinkParamsConsumed = false;
  }

  async ionViewWillEnter() {
    this.isActive = true;
    this.setupHardwareBackButton();
    await this.handleDeepLinkFromQuery();
    await this.loadModeData();
  }

  async loadModeData() {
    const currentMode = this.mapInteractionService.getMode();
    await this.setMapMode(currentMode);
    if (this.mode === 'special') {
      await this.loadSpecialMapCategories();
    } else {
      this.fetchCategories();
    }
  }

  async ionViewDidEnter() {
    setTimeout(() => this.map?.resize(), 0);
  }

  async refreshView() {
    if (this.isConnected) {
      this.mapNavigationService.setSearchQuery('');
      await this.resetMapView();
      await this.resetCategories();
      await this.navigateModalToCategoryFilter();
      this.mapInteractionService.emitMapInteracted();
    }
  }

  getGroupClusterIconKey(groupId: string): string {
    const groupCategory = this.groupedCategories.find((g) => g.group.id === groupId);

    const groupIconFile =
      groupCategory?.group?.icon ??
      groupCategory?.categories.find((c) => c?.customIcon?.fileName)?.customIcon?.fileName ??
      'location_on';

    const groupHex = this.theme.selectNullable(groupCategory?.group?.color);

    const catHex = (() => {
      const cat = groupCategory?.categories.find((category) => {
        return !!this.theme.selectNullable(category?.customIcon?.color);
      });
      if (!cat) return undefined;
      return this.theme.selectNullable(cat.customIcon?.color);
    })();

    const envHex = this.theme.getColors().accent?.grey ?? '#666';

    const colorHex = groupHex ?? catHex ?? envHex;
    return `cluster_${groupIconFile}|${colorHex}`;
  }

  async onClusterClick(groupId: string, ev: ClusterClickEvent): Promise<void> {
    if (!this.map) return;

    const feature = ev.features?.[0];
    if (!feature) return;

    if (feature.geometry.type !== 'Point') return;

    const coords = (feature.geometry.coordinates as [number, number]) ?? null;
    if (!coords) return;

    const clusterId = (feature.properties?.['cluster_id'] as number | undefined) ?? null;
    if (clusterId == null) return;

    const srcId = this.idForGroup(groupId, 'src');

    const src: GeoJSONSource | undefined = this.map.getSource(srcId);
    if (!src || typeof src.getClusterExpansionZoom !== 'function') return;

    try {
      const zoom = await src.getClusterExpansionZoom(clusterId);
      if (zoom == null) return;

      this.map.easeTo({ center: coords, zoom });
    } catch (err) {
      console.warn('Failed to expand cluster:', err);
    }
  }

  subscribeToMode() {
    this.mapInteractionService.mode$
      .pipe(takeUntilDestroyed(this.destroyRef), distinctUntilChanged())
      .subscribe((m) => {
        if (this.mode !== m) {
          this.mode = m;
          void this.onModeChange(m);
        }
      });
  }

  getGroupData(id: string): GeoJSON.FeatureCollection<GeoJSON.Geometry> {
    return this.groupedPoisGeoJson[id] ?? this.emptyFeatureCollection;
  }

  fetchCategories() {
    this.poiService
      .getAllCategories()
      .pipe(
        take(1),
        catchError((error) => {
          console.error('Failed to fetch categories:', error);
          return of([]);
        }),
      )
      .subscribe(async (categories) => {
        this.categories = categories;
        this.mapNavigationService.setFilterCategories(this.categories);
        this.buildCategoryGroupMap();

        if (this.lastMapEvent) {
          await this.processMapEvent(this.lastMapEvent);
        }

        this.loadPois();

        if (!this.isModalOpen) {
          await this.openFilterModal();
        }
      });
  }

  private setupHardwareBackButton(): void {
    this.backButtonSub?.unsubscribe();

    this.backButtonSub = this.platform.backButton.subscribeWithPriority(100, async () => {
      const top = await this.modalController.getTop();
      if (!top || !this.modalRef || !this.isModalOpen) {
        return;
      }

      await this.handleHardwareBackButton();
    });
  }

  private async handleHardwareBackButton(): Promise<void> {
    if (!this.modalRef || !this.isModalOpen) {
      return;
    }

    const nav = this.getIonNavEl();
    if (!nav) {
      await this.closeFilterModal();
      return;
    }

    const canGoBack = await nav.canGoBack();

    if (canGoBack) {
      await nav.pop({ animated: true });
    }
  }

  private async processMapEvent(event: {
    categoryId: string;
    categoryDetailsId: string;
    selectedCategories: PageType[];
    pageType: PageType;
    categoryName: string;
    triggeredPoiViewByList: boolean;
    selectedCategoryIds?: string[];
  }) {
    this.selectedCategoryId = event.categoryId;
    this.selectedCategory = this.findCategoryById(event.categoryId);
    this.selectedCategoryDetailsId = event.categoryDetailsId;
    this.selectedCategories = event.selectedCategories;
    this.selectedPageType = event.pageType;
    this.selectedCategoryName = event.categoryName;

    const incomingIds = Array.isArray(event.selectedCategoryIds) ? event.selectedCategoryIds : [];
    const known = new Set(this.categories.map((c) => c.id));
    const hasMatch = incomingIds.some((id) => known.has(id));

    if (this.mode === 'normal' && hasMatch) {
      this.selectedCategoryIds = incomingIds;
      await this.saveSelectedIdsToStorage();
    }

    if (this.allPois.length > 0 && this.mode === 'normal') {
      await this.updateVisibleMarkers(event.triggeredPoiViewByList);
    }
  }

  readonly specialComponents$: Observable<Type<unknown>[]> = (() => {
    const modules = this.moduleRegistryService.getFeatureModules().filter(
      (
        m,
      ): m is FeatureModule<FeedItem | null> & {
        registerSpecialMap: NonNullable<FeatureModule<FeedItem | null>['registerSpecialMap']>;
      } => !!m.registerSpecialMap,
    );

    if (modules.length === 0) {
      return of([] as Type<unknown>[]);
    }

    const streams = modules.map((m) =>
      m.registerSpecialMap().pipe(
        map((integration) => integration?.layerComponent as Type<unknown> | undefined),
        catchError(() => of(undefined)),
      ),
    );

    return combineLatest(streams).pipe(
      map((components) => components.filter((c): c is Type<unknown> => !!c)),
    );
  })();

  async resetCategories(): Promise<void> {
    this.lastMapEvent = null;
    this.selectedPageType = PageType.filterList;
    this.selectedCategory = null;
    await this.updateVisibleMarkers();
  }

  persistModalState() {
    this.mapNavigationService.setUpdateMap(
      this.selectedCategoryId,
      this.selectedCategoryDetailsId,
      this.selectedCategories,
      this.selectedPageType,
      this.selectedCategoryName,
      false,
      this.selectedCategoryIds,
    );
  }

  loadPois() {
    forkJoin({
      allPois: this.fetchAllPois(),
      modulePois: this.fetchModulePois(),
      hardcodedCategoryPois: this.fetchHardcodedCategoryPois(),
    })
      .pipe(
        take(1),
        catchError((error) => {
          const combinedError = new Error('Error fetching POIs');
          combinedError.stack = `${error}`;
          return throwError(() => combinedError);
        }),
      )
      .subscribe(async ({ allPois, modulePois, hardcodedCategoryPois }) => {
        this.allPois = this.translatePois(allPois);
        this.modulePois = this.translatePois(modulePois);
        this.hardcodedCategoryPois = this.translatePois(hardcodedCategoryPois);

        if (this.lastMapEvent && !this.selectedCategory) {
          await this.processMapEvent(this.lastMapEvent);
        } else {
          await this.updateVisibleMarkers();
        }
      });
  }

  async updateVisibleMarkers(triggeredPoiViewByList: boolean = false) {
    let poisToDisplay: Poi[];
    let selectedPoi: Poi | undefined;

    const searching = this.isSearching();

    if (searching) {
      await this.resetMapView();
      poisToDisplay = this.filterPois();
    } else if (
      (this.selectedPageType === PageType.poiDetails || triggeredPoiViewByList) &&
      this.selectedCategoryDetailsId
    ) {
      selectedPoi = this.allPois.find((poi) => poi.id === this.selectedCategoryDetailsId);
      if (selectedPoi) {
        const categoryId = selectedPoi?.categories?.[0]?.id ?? '';
        this.selectedCategory = this.findCategoryById(categoryId);

        poisToDisplay = this.filterPois();

        await this.mapInteractionService.flyToPoi({
          lat: selectedPoi.location.coordinates.latitude,
          lng: selectedPoi.location.coordinates.longitude,
        });
      } else {
        poisToDisplay = [];
      }
    } else if (this.selectedCategory || this.selectedCategoryIds.length > 0) {
      await this.resetMapView();
      poisToDisplay = this.filterPois();
    } else {
      await this.resetMapView();
      poisToDisplay = [...this.modulePois, ...this.hardcodedCategoryPois];
    }

    await this.applyGroupedCategorySelectionFromPois(poisToDisplay);
    this.createGeoJSONFeatures(poisToDisplay);
  }

  private createGeoJSONFeatures(pois: Poi[]): void {
    const defaultColors = this.theme.field((theme) => theme?.colors?.accent?.grey ?? '#666');

    const regularFeatures = Poi.toGeoJSONFeatures(
      pois,
      this.selectedCategory,
      this.translationService.getCurrentLocale(),
      defaultColors,
      this.selectedCategoryDetailsId,
      this.theme.themeName(),
      false,
    );

    const simpleFeatures = Poi.toGeoJSONFeatures(
      pois,
      this.selectedCategory,
      this.translationService.getCurrentLocale(),
      defaultColors,
      this.selectedCategoryDetailsId,
      this.theme.themeName(),
      true,
    );

    this.regularPoisGeoJson = {
      type: 'FeatureCollection',
      features: regularFeatures,
    };

    this.simplePoisGeoJson = {
      type: 'FeatureCollection',
      features: simpleFeatures,
    };

    const bucket: Record<string, GeoJSON.Feature[]> = {};
    for (const feature of regularFeatures) {
      const poiId = feature.properties?.['poiId'] as string | undefined;
      const poi = pois.find((p) => p.id === poiId);
      const catId = poi?.categories?.[0]?.id ?? '';
      const groupId = this.categoryToGroup.get(catId) ?? 'ungrouped';

      if (!bucket[groupId]) {
        bucket[groupId] = [];
      }

      bucket[groupId].push(feature);
    }

    const collections: Record<string, GeoJSON.FeatureCollection<GeoJSON.Geometry>> = {};
    for (const groupCategory of this.groupedCategories) {
      const groupId = groupCategory.group.id;
      collections[groupId] = { type: 'FeatureCollection', features: bucket[groupId] ?? [] };
    }

    collections['ungrouped'] = {
      type: 'FeatureCollection',
      features: bucket['ungrouped'] ?? [],
    };

    this.groupedPoisGeoJson = collections;
  }

  protected idForGroup(rawId: string, kind: 'src' | 'lyr' | 'cl'): string {
    switch (kind) {
      case 'src':
        return `pois-${rawId}`;
      case 'lyr':
        return `poi-markers-${rawId}`;
      case 'cl':
        return `poi-clusters-${rawId}`;
      default:
        return `poi-${rawId}`;
    }
  }

  private async applyGroupedCategorySelectionFromPois(poisToDisplay: Poi[]): Promise<void> {
    if (this.mode !== 'normal') return;
    if (this.selectedCategoryIds?.length) return;
    if (!poisToDisplay?.length) return;

    const inferred = this.mapService.inferSelectedCategoryIdsFromPois(
      poisToDisplay,
      this.getGroupedCategories(),
    );
    const inferredIds = Array.isArray(inferred) ? inferred.filter((id) => id?.length) : [];
    if (!inferredIds.length) return;

    if (this.shouldUpdateSelectedCategoryIds(inferredIds)) {
      this.selectedCategoryIds = inferredIds;
      await this.saveSelectedIdsToStorage();

      this.mapNavigationService.setUpdateMap(
        '',
        '',
        [PageType.filterList],
        PageType.filterList,
        this.translationService.translate({ key: 'map.category_filter.title', params: {} }) ?? '',
        false,
        this.selectedCategoryIds,
      );
    }
  }

  private async ensureSpecialDefaults(): Promise<void> {
    if (this.mode !== 'special') return;

    const key = this.getStorageKeyForMode();
    const saved = await this.storageService.getObject<string[]>(key);

    if (!saved) {
      this.selectedCategoryIds = (this.categories ?? []).map((c) => c.id).filter(Boolean);
      await this.saveSelectedIdsToStorage();
    }
  }

  private shouldUpdateSelectedCategoryIds(nextIds: string[]): boolean {
    const current = new Set(this.selectedCategoryIds ?? []);
    const incoming = new Set(nextIds);
    if (current.size !== incoming.size) return true;
    for (const id of incoming) if (!current.has(id)) return true;
    return false;
  }

  private async initializeComponent() {
    this.modules = this.moduleRegistryService
      .getFeatureModules()
      .filter((m) => !!m.registerSpecialMap);

    await this.setOnlineStatus();
    this.subscribeToTabRefresh();
    this.subscribeToMapEvents();

    combineLatest([this.networkStatus$, this.theme.isDarkMode$, this.mapService.onMapReady])
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        filter(([mapReady]) => mapReady !== undefined),
      )
      .subscribe(([isConnected, isDarkMode]) => {
        this.updateMapStyle(isConnected, isDarkMode);
      });

    this.isActive = true;
  }

  private translatePois(pois: Poi[]): Poi[] {
    return pois.map((poi) => {
      const translatedPoi = { ...poi };
      if (translatedPoi.translatableName) {
        translatedPoi.name = this.translationService.translate(translatedPoi.translatableName);
      }
      return translatedPoi;
    });
  }

  private async updateControlPositions(position: 'top-right' | 'bottom-right'): Promise<void> {
    this.controlPosition = position;
    this.mapService.updateControlPositions(position);
  }

  get controllerPosition() {
    return this.controlPosition;
  }

  private subscribeToMapEvents() {
    this.mapNavigationService.mapEvents$
      .pipe(
        filter((event): event is NonNullable<typeof event> => event !== null),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(async (event) => {
        if (event) {
          this.lastMapEvent = event;
          if (this.categories.length > 0) {
            await this.processMapEvent(event);
          }
        }
      });

    this.mapNavigationService.updateModuleCategoryName$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((categoryName) => {
        if (categoryName) this.selectedCategoryName = categoryName;
      });

    this.mapInteractionService.mapInteracted
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        void this.modalBreakpointService?.collapse().catch();
      });

    this.mapNavigationService.debouncedSearchQuery$
      .pipe(takeUntilDestroyed(this.destroyRef), skip(1))
      .subscribe(async (term) => {
        this.searchTerm = (term ?? '').trim().toLowerCase();
        await this.updateVisibleMarkers();

        if (this.mode === 'special') {
          if (term) {
            await this.pushToSearch();
          } else if (this.selectedPageType !== PageType.poiDetails) {
            await this.navigateModalToCategoryFilter(false);
          }
        } else if (this.mode === 'normal' && term) {
          await this.pushToSearch();
        } else if (
          this.mode === 'normal' &&
          !term &&
          this.selectedPageType !== PageType.poiDetails
        ) {
          await this.navigateModalToCategoryFilter(false);
        }
      });

    this.mapNavigationService.searchState$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(async (state) => {
        if (!state) await this.navigateModalToCategoryFilter(false);
        if (this.mode === 'special') {
          if (state) {
            await this.pushToSearch();
          }
        } else if (this.mode === 'normal' && state) {
          await this.pushToSearch();
        } else if (
          this.mode === 'normal' &&
          !state &&
          this.selectedPageType !== PageType.poiDetails
        ) {
          await this.navigateModalToCategoryFilter(false);
        }
      });
  }

  async onMapLoad(map: MapLibreMap) {
    this.map = map;
    this.mapService.setMap(map);
  }

  async onMapMoveEnd() {
    if (!this.map) return;
    const currentCenter = this.map.getCenter();
    const threshold = 9500;

    const distance = this.mapNavigationService.calculateDistance(
      [currentCenter.lng, currentCenter.lat],
      this.config.map.center,
    );

    const shouldShowButton = distance > threshold;

    if (this.previousShouldShowButton !== shouldShowButton) {
      await this.modalBreakpointService.collapse();
      this.showCenterButton = shouldShowButton;
      this.previousShouldShowButton = shouldShowButton;
    }
  }

  async onCenterButtonClick() {
    await this.resetMapView();
  }

  private fetchAllPois() {
    return this.poiService.getAllPois().pipe(
      take(1),
      catchError(() => {
        return of([]);
      }),
    );
  }

  private updateMapStyle(isConnected: boolean, isDarkMode: boolean) {
    updateMapStyleWithTiles(
      isConnected,
      isDarkMode,
      (style) => {
        this.mapStyle = style;
      },
      this.map,
    );
  }

  private fetchModulePois() {
    return this.poiService.getPoisFromModules().pipe(
      take(1),
      catchError(() => of([])),
    );
  }

  private fetchHardcodedCategoryPois() {
    return this.poiService.getPois([this.wasteCategoryId]).pipe(
      take(1),
      catchError(() => of([])),
    );
  }

  private isSearching(): boolean {
    return (this.searchTerm ?? '').trim().length > 0;
  }

  private filterPois(): Poi[] {
    const searching = this.isSearching();
    const mayApplyCategoryFilters = this.filterEnabled && !searching;

    return this.mapService.filterPois({
      allPois: [...this.allPois, ...this.modulePois, ...this.hardcodedCategoryPois],
      selectedCategoryIds: mayApplyCategoryFilters
        ? this.selectedCategory
          ? []
          : this.selectedCategoryIds
        : [],
      selectedCategory: mayApplyCategoryFilters ? this.selectedCategory : null,
      searchTerm: this.searchTerm,
      locale: this.translationService.getCurrentLocale(),
    });
  }

  private async setOnlineStatus() {
    this.isConnected = await this.connectivityService.checkOnlineStatus();
    this.networkStatus$.next(this.isConnected);
  }

  private async initializeNetwork(): Promise<void> {
    this.isConnected = await this.connectivityService.checkOnlineStatus();

    this.networkStatus$.next(this.isConnected);

    this.updateMapStyle(this.isConnected, this.theme.is('dark'));

    this.networkListener = await Network.addListener('networkStatusChange', (status) => {
      this.isConnected = status.connected;
      this.networkStatus$.next(status.connected);
      this.updateMapStyle(status.connected, this.theme.is('dark'));
    });
  }

  private async removeNetworkListener() {
    if (this.networkListener) {
      await this.networkListener.remove();
    }
  }

  private subscribeToTabRefresh() {
    this.refreshService.refresh$
      .pipe(
        filter((tabType) => tabType === TabType.map),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(async () => {
        if (this.router.url === '/map') {
          await this.refreshView();
        }
      });
  }

  private findCategoryById(id: string): Category | null {
    return this.categories.find((category) => category.id === id) || null;
  }

  private async resetMapView() {
    if (!this.map) return;
    await this.mapInteractionService.flyToCenter({
      lat: environment.map.center[1],
      lon: environment.map.center[0],
    });
  }

  async onPoiClick($event: (MapMouseEvent & { features?: MapGeoJSONFeature[] }) & EventData) {
    if (this.clickBusy) return;
    this.clickBusy = true;

    try {
      const feature = $event.features?.[0] as MapGeoJSONFeature | undefined;
      const props = (feature?.properties ?? {}) as unknown as PoiFeatureProps;

      const poiId: string | undefined = props.poiId ?? props.id;
      let categoryId: string | undefined = props.categoryId;

      if (!poiId) return;

      if (!categoryId) {
        const clickedPoi =
          this.allPois.find((p) => p.id === poiId) ||
          this.modulePois.find((p) => p.id === poiId) ||
          this.hardcodedCategoryPois.find((p) => p.id === poiId);
        categoryId = clickedPoi?.categories?.[0]?.id ?? '';
      }

      this.selectedPageType = PageType.poiDetails;
      this.selectedCategoryDetailsId = poiId;
      this.selectedCategoryId = categoryId ?? '';
      this.selectedCategory = this.findCategoryById(categoryId ?? '') || null;

      if (this.modalRef) {
        await this.modalBreakpointService.open();
        await this.pushToPoiDetails(poiId);
        return;
      }

      await this.openFilterModal();
    } finally {
      this.clickBusy = false;
    }
  }

  async onMapClick($event: MapMouseEvent & EventData) {
    if (this.mode === 'normal') {
      const features = this.map?.queryRenderedFeatures($event.point, {
        layers: this.interactiveLayerIds,
      });

      if (!features || features.length === 0) {
        this.mapInteractionService.onMapClick($event);
      }
    }
  }

  getGroupedCategories(): { group: GroupCategory; categories: Category[] }[] {
    return this.mapService.buildGroupedCategories(this.categories);
  }

  private buildCategoryGroupMap(): void {
    this.categoryToGroup.clear();
    this.groupedCategories = this.getGroupedCategories();

    for (const groupCategory of this.groupedCategories) {
      const groupId = groupCategory.group?.id;
      if (!groupId) continue;
      for (const category of groupCategory.categories ?? []) {
        if (category?.id) this.categoryToGroup.set(category.id, groupId);
      }
    }

    this.updateInteractiveLayerIds();
  }

  private updateInteractiveLayerIds(): void {
    this.interactiveLayerIds = this.groupedCategories.flatMap((gc) => [
      this.idForGroup(gc.group.id, 'lyr'),
      this.idForGroup(gc.group.id, 'cl'),
    ]);
  }

  private async loadSelectedIdsFromStorage(): Promise<void> {
    const key = this.getStorageKeyForMode();
    const saved = await this.storageService.getObject<string[]>(key);
    if (Array.isArray(saved)) {
      this.selectedCategoryIds = saved.filter((id) => id.length > 0);
    }
  }

  private async saveSelectedIdsToStorage(): Promise<void> {
    const key = this.getStorageKeyForMode();
    await this.storageService.set<string[]>(key, this.selectedCategoryIds);
  }

  private buildRootForModal() {
    if (this.selectedPageType === PageType.poiDetails) {
      if (this.selectedCategory?.source === 'API') {
        return {
          rootPage: MapDetailsPageComponent,
          rootParams: {
            poiId: this.selectedCategoryDetailsId,
            categoryName: this.selectedCategoryName,
            categories: this.categories,
          },
        };
      }
      return {
        rootPage: this.selectedCategory?.detailsComponent,
        rootParams: {
          poiId: this.selectedCategoryDetailsId,
          categoryId: this.selectedCategoryId,
          categoryName: this.selectedCategoryName,
          categories: this.categories,
        },
      };
    }

    if (this.selectedPageType === PageType.poiList) {
      if (this.mode === 'special' && this.selectedCategoryName?.toLowerCase?.() === 'favorites') {
        return {
          rootPage: this.modules[0].poiListMapComponent,
          rootParams: {
            categoryName: 'favorites',
            categoryId: 'feature_funfair.map.category_list.categories.favorites',
            categories: [],
            isFromBookmark: true,
          },
        };
      } else {
        if (this.selectedCategory?.source === 'API') {
          return {
            rootPage: PoiListPageComponent,
            rootParams: {
              categoryName: this.selectedCategoryName,
              categories: this.categories,
              categoryId: this.selectedCategoryId,
              selectedCategoryIds: this.selectedCategoryIds,
            },
          };
        }
        return {
          rootPage: this.selectedCategory?.dashboardComponent,
          rootParams: {
            categoryId: this.selectedCategory?.id,
            categories: this.categories,
            fromMap: true,
          },
        };
      }
    }

    if (this.mode === 'special' && this.selectedPageType === PageType.searchList) {
      return {
        rootPage: this.modules[0].searchMapComponent,
      };
    }

    return {
      rootPage: CategoryFilterComponent,
      rootParams: {
        categoryName: this.selectedCategoryName,
        categories: this.categories,
        selectedCategoryIds: this.selectedCategoryIds,
      },
    };
  }

  async openFilterModal() {
    if (await this.modalController.getTop()) {
      return;
    }
    if (this.modalRef) {
      await this.modalBreakpointService?.collapse();
      return;
    }

    this.isModalOpen = true;
    await this.updateControlPositions('top-right');

    const { rootPage, rootParams } = this.buildRootForModal();

    this.calculateBreakPoints();

    this.modalRef = await this.modalController.create({
      mode: 'ios',
      backdropDismiss: false,
      canDismiss: true,
      handle: true,
      handleBehavior: 'cycle',
      animated: true,
      expandToScroll: true,
      breakpoints: Object.values(this.breakPoints),
      initialBreakpoint: this.breakPoints.collapsed,
      showBackdrop: false,
      cssClass: 'map-modal',
      focusTrap: false,
      component: MapBaseFilterComponent,
      componentProps: { rootPage, rootParams },
    });
    await this.modalRef.present();

    this.startWatchModalBreakpoint();
  }

  private calculateBreakPoints() {
    const viewportHeight = window.innerHeight;
    const computedStyle = getComputedStyle(document.documentElement);
    const safeAreaTop = Number.parseInt(
      computedStyle.getPropertyValue('--safe-area-inset-top') || '0',
      10,
    );
    const safeAreaBottom = Number.parseInt(
      computedStyle.getPropertyValue('--safe-area-inset-bottom') || '0',
      10,
    );
    const tabbarHeight = Number.parseInt(
      computedStyle.getPropertyValue('--tabbar-height') || '0',
      10,
    );
    const padding = 30;
    const mapUIHeight = 200;

    const adjustedHeight =
      viewportHeight - safeAreaTop - safeAreaBottom - padding - tabbarHeight - mapUIHeight;

    const filterHeight = 225 + 20;
    const searchBarHeight = 70;

    this.breakPoints.collapsed = filterHeight / adjustedHeight;
    this.breakPoints.closed = searchBarHeight / adjustedHeight;
  }

  private startWatchModalBreakpoint() {
    const element = this.modalRef?.shadowRoot?.querySelector<HTMLElement>('[part=content]');
    if (element) {
      this.watchModalBreakpoint(element);
    }
  }

  private watchModalBreakpoint(element: HTMLElement) {
    if (element) {
      const computedStyle = getComputedStyle(element);
      const position = computedStyle?.transform
        ?.replace(/(matrix\(|\)|\s)/g, '')
        .split(',')
        .map((e) => Number.parseFloat(e))
        .slice(-1)[0];
      if (!Number.isNaN(position)) {
        document.body.style.setProperty('--modal-position', `${position}`);
        document.body.style.setProperty('--modal-height', `${element.clientHeight}`);
        if (position < 1) {
          this.modalRef?.classList.add('is-open');
          this.modalBreakpointService?.isOpen.set(true);
        } else {
          this.modalRef?.classList.remove('is-open');
          this.modalBreakpointService?.isOpen.set(false);
        }
      }
      requestAnimationFrame(this.watchModalBreakpoint.bind(this, element));
    }
  }

  private getStorageKeyForMode(): string {
    return this.mode === 'special' ? StorageKeyType.SPECIAL_MAP : StorageKeyType.CORE_MAP;
  }

  private getIonNavEl(): HTMLIonNavElement | null {
    if (!this.modalRef) return null;
    return (
      (this.modalRef.querySelector('ion-nav') as HTMLIonNavElement | null) ??
      (this.modalRef.shadowRoot?.querySelector('ion-nav') as HTMLIonNavElement | null)
    );
  }

  async closeFilterModal(): Promise<void> {
    if (!this.modalRef) return;
    try {
      await this.modalBreakpointService.close();
    } catch (err) {
      console.warn('Error while closing modal:', err);
    } finally {
      this.isModalOpen = false;
      this.modalRef = undefined;
      await this.updateControlPositions('bottom-right');
    }
  }

  private async pushToPoiDetails(poiId: string) {
    const nav = this.getIonNavEl();
    if (!nav) return;

    if (this.selectedCategory?.source === 'API') {
      await nav.push(
        MapDetailsPageComponent,
        {
          poiId: poiId,
          categoryId: this.selectedCategoryId,
          categoryName: this.selectedCategoryName,
          categories: this.categories,
        },
        { animated: true },
      );
    } else {
      await nav.push(
        asComponent(this.selectedCategory?.detailsComponent),
        {
          poiId: this.selectedCategoryDetailsId,
          categoryName: this.selectedCategoryName,
          categories: this.categories,
          categoryId: this.selectedCategoryId,
        },
        { animated: true },
      );
    }
  }

  private async navigateModalToCategoryFilter(collapse: boolean = true): Promise<void> {
    if (!this.modalRef) return;

    this.selectedPageType = PageType.filterList;
    this.selectedCategory = null;

    await this.navService.setRoot(
      CategoryFilterComponent,
      {
        categoryName: this.selectedCategoryName,
        categories: this.categories,
        selectedCategoryIds: this.selectedCategoryIds,
      },
      { animated: true },
    );

    if (collapse) {
      await this.modalBreakpointService.collapse();
    }
  }

  private async pushToSearch() {
    const nav = await this.getReadyIonNavEl();
    if (!nav) return;

    let component;

    if (this.mode === 'special') {
      component = this.modules[0]?.searchMapComponent;
      if (!component) return;

      const searchCmp = asComponent(component);
      if (!searchCmp) return;

      const active = await nav.getActive();
      if (active?.component === searchCmp) {
        return;
      }
    } else if (this.mode === 'normal') {
      component = SearchPageComponent;

      const active = await nav.getActive();
      if (active?.component === component) {
        return;
      }
    }

    if (this.selectedCategory?.source === 'API') {
      return;
    }

    this.selectedPageType = PageType.searchList;

    try {
      if (component) {
        await nav.push(
          component,
          {
            searchTerm: this.searchTerm,
            allPois: this.allPois,
            modulePois: this.modulePois,
            hardcodedCategoryPois: this.hardcodedCategoryPois,
          },
          { animated: true },
        );
      } else {
        console.warn('Search component is undefined');
      }
    } catch (err) {
      console.warn('Failed to push search component:', err);
    }
  }

  private async loadSpecialMapCategories() {
    const result = await firstValueFrom(
      this.moduleRegistryService.getFirstSpecialMapIntegration$(),
    );
    this.categories = result?.categories ?? [];
    this.mapNavigationService.setFilterCategories(this.categories);
    this.buildCategoryGroupMap();
    await this.ensureSpecialDefaults();

    if (this.lastMapEvent) {
      await this.processMapEvent(this.lastMapEvent);
    }

    this.loadPois();

    if (!this.isModalOpen) {
      await this.openFilterModal();
    }
  }

  async onModeChange(next: MapMode) {
    await this.setMapMode(next);

    if (this.mode === 'special') {
      await this.loadSpecialMapCategories();
    } else {
      this.fetchCategories();
    }

    await this.loadSelectedIdsFromStorage();

    const preservePages = new Set<PageType>([
      PageType.poiDetails,
      PageType.poiList,
      PageType.searchList,
    ]);

    const keepCurrent =
      preservePages.has(this.selectedPageType) ||
      (this.lastMapEvent && preservePages.has(this.lastMapEvent.pageType));

    if (!keepCurrent) {
      await this.resetMapView();
      await this.updateVisibleMarkers();
    }

    await this.openFilterModal();

    if (!keepCurrent) {
      await this.navigateModalToCategoryFilter();
    }
  }

  private async setMapMode(next: MapMode) {
    this.mapInteractionService.setMode(next);
    this.mode = next;
  }

  private async getReadyIonNavEl(): Promise<HTMLIonNavElement | null> {
    let nav = this.getIonNavEl();
    if (nav) return nav;

    await Promise.resolve();
    nav = this.getIonNavEl();
    return nav;
  }

  private parsePageType(value: string | null | undefined): PageType {
    switch ((value ?? '').toLowerCase()) {
      case 'poidetails':
        return PageType.poiDetails;
      case 'poilist':
        return PageType.poiList;
      case 'filterlist':
        return PageType.filterList;
      case 'searchlist':
        return PageType.searchList;
      default:
        return PageType.poiDetails;
    }
  }

  private async handleDeepLinkFromQuery(): Promise<void> {
    if (this.deepLinkParamsConsumed) return;

    const qp = this.route.snapshot.queryParamMap;
    const poiId = qp.get('poiId');
    const categoryId = qp.get('categoryId') ?? '';
    const mode = (qp.get('mode') as MapMode) ?? 'normal';
    const pageType = this.parsePageType(qp.get('pageType'));
    const categoryName = qp.get('categoryName') ?? '';
    const selectedCategoryIds = (qp.get('selectedCategoryIds') ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    const deeplinking = (qp.get('deeplinking') ?? '').toLowerCase() === 'true';
    const categoryParam = (qp.get('category') ?? '').toLowerCase();

    await this.setMapMode(mode);

    if (poiId) {
      this.lastMapEvent = {
        categoryId,
        categoryDetailsId: poiId,
        selectedCategories: [pageType],
        pageType,
        categoryName,
        triggeredPoiViewByList: false,
        selectedCategoryIds: selectedCategoryIds.length ? selectedCategoryIds : undefined,
      };

      this.selectedPageType = pageType;
      this.selectedCategoryDetailsId = poiId;
      this.selectedCategoryId = categoryId;
      this.selectedCategoryName = categoryName;
    }

    if (poiId && mode === 'special') {
      this.mapDeeplinkService.setSpecialModeDeepLink({
        poiId,
        categoryId,
        categoryName,
        selectedCategoryIds,
      });
    }

    if (deeplinking && mode === 'special' && categoryParam === 'favorites') {
      this.selectedPageType = PageType.poiList;
      this.selectedCategoryName = 'favorites';

      this.lastMapEvent = {
        categoryId: categoryId,
        categoryDetailsId: '',
        selectedCategories: [PageType.poiList],
        pageType: PageType.poiList,
        categoryName: this.selectedCategoryName,
        triggeredPoiViewByList: true,
        selectedCategoryIds: selectedCategoryIds.length ? selectedCategoryIds : undefined,
      };
    }

    this.deepLinkParamsConsumed = true;
    void this.router.navigate([], { queryParams: {}, replaceUrl: true });
  }

  protected readonly iconFontSize = IconFontSize;

  private subscribeToResetMapView() {
    this.mapInteractionService.resetMapView
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(async () => {
        await this.refreshView();
        await this.loadModeData();
      });
  }

  private subscribeToFilterEnabled() {
    this.mapInteractionService.filterEnabled$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((v) => {
        this.filterEnabled = v;
        void this.updateVisibleMarkers();
      });
  }

  private subscribeToToggleModal() {
    this.modalBreakpointService.isModalToggled$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(async () => {
        await this.resetMapView();
      });
  }
}
