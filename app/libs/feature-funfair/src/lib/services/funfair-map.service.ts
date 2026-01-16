import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, defer, filter, from, map, Observable, of, shareReplay } from 'rxjs';
import { FunfairIconService } from './funfair-icon.service';
import { TranslocoService } from '@jsverse/transloco';
import { FunfairBookmarkService } from './funfair-bookmark.service';
import { Map as MapLibreMap } from 'maplibre-gl';
import { FunfairCategory, PredefinedCategory } from '../models/funfair-category.model';
import {
  Category,
  CustomIcon,
  DesignConfigService,
  FeedItem,
  FeedItemLayoutType,
  GeoCoordinates,
  GroupCategory,
  Image,
  MapIntegration,
  MapInteractionService,
  MapService,
  Poi,
  PoiCategory,
  PoiContactPoint,
  PoiLocation,
  PoiWithDistance,
  StorageKeyType,
} from '@sw-code/urbo-core';
import { FUNFAIR_MODULE_INFO } from '../feature-funfair-module';
import { DataService } from './geojson-data.service';
import { Feature, Geometry } from 'geojson';
import { switchMap } from 'rxjs/operators';
import { FunfairMapCoreComponent } from '../components/funfair-map-core/funfair-map-core.component';
import { FunfairPoiListPageComponent } from '../components/funfair-poi-list/funfair-poi-list-page.component';
import { FunfairMapDetailsPageComponent } from '../components/funfair-map-details/funfair-map-details-page.component';
import { getDistance } from 'geolib';
import { Properties } from '../models/feature.model';
import { FunfairPoiCardComponent } from '../components/fun-fair-poi-card/funfair-poi-card.component';
import { FUNFAIR_CONFIG, FunfairConfig } from '../funfair-tokens';

@Injectable({ providedIn: 'root' })
export class FunfairMapService {
  mapReadyPromise: Promise<MapLibreMap>;
  private readonly mapInstanceSubject = new BehaviorSubject<MapLibreMap | null>(null);
  private readonly moduleId = inject(FUNFAIR_MODULE_INFO).id;
  private funfairMapInstance?: MapLibreMap;
  private mapReadyResolver!: (map: MapLibreMap) => void;
  private readonly iconService = inject(FunfairIconService);
  private readonly translocoService = inject(TranslocoService);
  private readonly themeService = inject(DesignConfigService);
  private readonly bookmarkService = inject(FunfairBookmarkService);
  private readonly dataService = inject(DataService);
  private readonly funfairModuleInfo = inject(FUNFAIR_MODULE_INFO);
  private readonly mapService = inject(MapService);
  private readonly mapInteractionService = inject(MapInteractionService);
  private readonly funfairConfig: FunfairConfig = inject(FUNFAIR_CONFIG);

  constructor() {
    this.mapReadyPromise = new Promise<MapLibreMap>((resolve) => {
      this.mapReadyResolver = resolve;
    });
  }

  get mapInstance() {
    return this.funfairMapInstance;
  }

  async setMapInstance(mapInstance: MapLibreMap | undefined) {
    if (!mapInstance) {
      console.warn('[FunfairMapService] setMapInstance called without a map');
      return;
    }

    this.mapInstanceSubject.next(mapInstance);
    this.funfairMapInstance = mapInstance;
    this.mapReadyResolver(mapInstance);

    void this.iconService.loadIcons(mapInstance, this.themeService.is('dark'));
  }

  clearMapInstance() {
    this.funfairMapInstance = undefined;
    this.mapReadyPromise = new Promise<MapLibreMap>((resolve) => {
      this.mapReadyResolver = resolve;
    });
  }

  async setHighlighting(
    selectedCategoryId: FunfairCategory | null,
    selectedFeatureId: string | string[] | null,
  ): Promise<void> {
    await this.mapInteractionService.mapReadyPromise;

    const map = this.mapService.getMap();
    if (!this.mapInstance) await this.mapReadyPromise;

    if (!map?.getLayer('active-centroid-layer') || !map?.getLayer('inactive-centroid-layer')) {
      console.warn('Layers not yet available. Waiting for map to be idle...');
      void map?.once('idle', () => {
        void this.setHighlighting(selectedCategoryId, selectedFeatureId);
      });
      return;
    }

    const primaryFill = this.themeService.select({
      light: 'primary_fill_light',
      dark: 'primary_fill_dark',
    });

    const secondaryFill = this.themeService.select({
      light: 'secondary_fill_light',
      dark: 'secondary_fill_dark',
    });

    let selectedIds: string[] = [];
    if (Array.isArray(selectedFeatureId)) selectedIds = selectedFeatureId.filter(Boolean);
    else if (selectedFeatureId) selectedIds = [selectedFeatureId];

    if (Array.isArray(selectedFeatureId) && selectedIds.length === 0) {
      map.setFilter('active-centroid-layer', ['==', ['get', 'id'], '__never__']);
      map.setFilter('inactive-centroid-layer', ['==', 'display', false]);
      map.setPaintProperty('filtered-geojson-fill-layer', 'fill-color', ['get', secondaryFill]);
      return;
    }

    if (selectedIds.length > 0) {
      map.setFilter('active-centroid-layer', ['in', ['get', 'id'], ['literal', selectedIds]]);
      map.setFilter('inactive-centroid-layer', ['==', 'display', false]);
      map.setPaintProperty('filtered-geojson-fill-layer', 'fill-color', [
        'case',
        ['in', ['get', 'id'], ['literal', selectedIds]],
        ['get', primaryFill],
        ['get', secondaryFill],
      ]);
      return;
    }

    if (selectedCategoryId === PredefinedCategory.favorites) {
      const favoriteIds = this.bookmarkService
        .getBookmarkedPOIs()
        .map((f) => f.id?.toString())
        .filter(Boolean) as string[];

      map.setFilter('active-centroid-layer', ['in', ['get', 'id'], ['literal', favoriteIds]]);
      map.setFilter('inactive-centroid-layer', ['==', 'display', false]);
      map.setPaintProperty('filtered-geojson-fill-layer', 'fill-color', [
        'case',
        ['in', ['get', 'id'], ['literal', favoriteIds]],
        ['get', primaryFill],
        ['get', secondaryFill],
      ]);
      return;
    }

    if (selectedCategoryId && selectedCategoryId !== PredefinedCategory.all) {
      map.setFilter('active-centroid-layer', ['==', ['get', 'category'], selectedCategoryId]);
      map.setFilter('inactive-centroid-layer', ['==', 'display', false]);
      map.setPaintProperty('filtered-geojson-fill-layer', 'fill-color', [
        'match',
        ['get', 'category'],
        selectedCategoryId,
        ['get', primaryFill],
        ['get', secondaryFill],
      ]);
      return;
    }

    map.setFilter('active-centroid-layer', null);
    map.setFilter('inactive-centroid-layer', ['==', 'display', false]);
    map.setPaintProperty('filtered-geojson-fill-layer', 'fill-color', ['get', primaryFill]);
  }

  private featureToPoi(
    feature: Feature<Geometry, Properties>,
    moduleCategory: Category,
    moduleCategories: Category[],
    currentLocale: string,
    isDarkMode: boolean,
  ): Poi {
    const properties = feature.properties ?? {};

    let lat = 0,
      lng = 0;
    if (feature.geometry.type === 'Point') {
      const [x, y] = feature.geometry.coordinates as [number, number];
      lng = Number(x) || 0;
      lat = Number(y) || 0;
    }

    const lightHex = (properties['primary_fill_light'] as string) || '#BE0000';
    const darkHex = (properties['primary_fill_dark'] as string) || '#D34E56';

    const sourceCatName = String(properties['category'] ?? '').trim();
    const matchingCoreCategory =
      moduleCategories.find((c) => (c.sourceCategories ?? []).some((sc) => sc === sourceCatName)) ??
      null;

    let iconName =
      (properties['icon'] as string) ||
      (properties['categoryIcon'] as string) ||
      matchingCoreCategory?.customIcon?.fileName ||
      'location_on';

    if (iconName.startsWith('urbo_')) {
      iconName = iconName.replace(/^urbo_/, '');
    }

    const poiCat = PoiCategory.of(
      matchingCoreCategory?.id ?? moduleCategory.id,
      sourceCatName,
      [
        {
          value: sourceCatName || matchingCoreCategory?.getLocalizedName('EN') || 'Fun Fair',
          language: 'EN',
        },
        {
          value: sourceCatName || matchingCoreCategory?.getLocalizedName('DE') || 'Volksfest',
          language: 'DE',
        },
      ],
      StorageKeyType.SPECIAL_MAP,
      isDarkMode ? darkHex : lightHex,
      new CustomIcon(iconName, darkHex, lightHex),
    );

    const additionalAttributes = new Map<string, string>();
    this.addStandNumberIfValid(properties, additionalAttributes);

    const images: Image[] = [];

    if (properties['image']) {
      images.push({
        highRes: {
          filename: `assets/feature-funfair/poi-images/${properties['image']}`,
        },
      });
    }

    return new Poi({
      id: String(properties['id'] ?? cryptoRandomId()),
      name: String(
        properties['name'] ?? matchingCoreCategory?.getLocalizedName(currentLocale) ?? 'POI',
      ),
      description: properties['description'] ?? '',
      images: images,
      url: '',
      location: new PoiLocation(new GeoCoordinates(lat, lng)),
      contactPoint: new PoiContactPoint('', '', ''),
      dateModified: String(properties['dateModified'] ?? new Date().toISOString()),
      categories: [poiCat],
      modulePath: this.funfairModuleInfo.id,
      accesbilityFeatures: [],
      additionalInfo: poiCat.getLocalizedName(currentLocale) ?? '',
      additionalAttributes: additionalAttributes,
    });
  }

  private addStandNumberIfValid(properties: Properties, attributesMap: Map<string, string>): void {
    const standNr = properties['Stand_Nr'];

    if (standNr != null) {
      const parsed = Number(standNr);

      if (!Number.isNaN(parsed) && parsed > 0) {
        attributesMap.set('StandNr', standNr.toString());
      }
    }
  }

  private buildModuleCategory(): Category {
    return new Category({
      id: 'fun-fair',
      sourceCategories: [],
      localizedNames: [
        { value: 'Fun Fair', language: 'EN' },
        { value: 'Volksfest', language: 'DE' },
      ],
      moduleInfo: this.funfairModuleInfo,
      source: 'MODULE',
      storageKeyType: StorageKeyType.SPECIAL_MAP,
      groupCategory: new GroupCategory(
        'fun',
        [
          { value: 'Fun & Leisure', language: 'EN' },
          { value: 'Freizeit & Spaß', language: 'DE' },
        ],
        StorageKeyType.SPECIAL_MAP,
        new CustomIcon(this.funfairModuleInfo.icon, '#FFB300', '#FF6F00'),
      ),
      dashboardComponent: FunfairPoiListPageComponent,
      detailsComponent: FunfairMapDetailsPageComponent,
      customIcon: new CustomIcon(this.funfairModuleInfo.icon, '#FFB300', '#FF6F00'),
    });
  }

  private buildCoreCategoriesFromFunfairConfig(): Category[] {
    const colorToHex = (c: 'red' | 'orange' | 'green' | 'blue' | 'main' | 'default') => {
      switch (c) {
        case 'red':
          return { light: '#BE0000', dark: '#D34E56' };
        case 'orange':
          return { light: '#F3791C', dark: '#E18B4E' };
        case 'green':
          return { light: '#75A816', dark: '#94C436' };
        case 'blue':
          return { light: '#0092EB', dark: '#008ADA' };
        case 'main':
          return { light: '#FFB300', dark: '#FF6F00' };
        default:
          return { light: '#969696', dark: '#585858' };
      }
    };

    const categories: Category[] = [];

    for (const group of this.dataService.categoryGroups) {
      const groupHex = colorToHex(group.iconColor);
      const groupCore = new GroupCategory(
        group.title,
        [
          { value: group.title, language: 'DE' },
          { value: group.titleEN, language: 'EN' },
        ],
        StorageKeyType.SPECIAL_MAP,
        new CustomIcon(group.icon, groupHex.light, groupHex.dark),
      );

      for (const cat of group.categories) {
        const hex = colorToHex(cat.iconColor);
        let iconName = cat.icon || 'location_on';

        if (iconName.startsWith('urbo_')) {
          iconName = iconName.replace(/^urbo_/, '');
        }

        const coreCat = new Category({
          id: cat.name,
          sourceCategories: cat.sourceCategories ?? [],
          localizedNames: [
            { value: cat.name, language: 'DE' },
            { value: cat.nameEN, language: 'EN' },
          ],
          storageKeyType: StorageKeyType.SPECIAL_MAP,
          moduleInfo: this.funfairModuleInfo,
          source: 'MODULE',
          groupCategory: groupCore,
          dashboardComponent: FunfairPoiListPageComponent,
          detailsComponent: FunfairMapDetailsPageComponent,
          customIcon: new CustomIcon(iconName, hex.dark, hex.light),
        });

        categories.push(coreCat);
      }
    }

    return categories;
  }

  getFunFairData(categoryFilter?: string | string[]): Observable<MapIntegration> {
    const moduleCategory = this.buildModuleCategory();
    const moduleCategories = this.buildCoreCategoriesFromFunfairConfig();
    const currentLocale = this.translocoService.getActiveLang() ?? 'en';
    const isDark = this.themeService.is('dark');

    return defer(() => from(this.dataService.ensureGeoJSONDataLoaded())).pipe(
      switchMap(() => this.dataService.getFilteredCentroidGeoJSON()),
      map((fc) => this.filterFeaturesByCategory(fc, categoryFilter)),
      filter((fc): fc is GeoJSON.FeatureCollection<Geometry, Properties> => !!fc),
      map((fc) => {
        return this.buildIntegrationFromCentroids(
          fc,
          moduleCategory,
          moduleCategories,
          currentLocale,
          isDark,
        );
      }),
      shareReplay({ bufferSize: 1, refCount: true }),
    );
  }

  getPoiWithDistanceById(
    poiId: string,
    currentLocation?: { lat: number; long: number } | null,
  ): Observable<PoiWithDistance | null> {
    return this.getFunFairData().pipe(
      map((integration) => {
        const poi = (integration?.poi ?? []).find((p) => p.id === poiId);
        if (!poi) {
          return null;
        }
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
      }),
      shareReplay({ bufferSize: 1, refCount: true }),
    );
  }

  private filterFeaturesByCategory(
    featureCollection: GeoJSON.FeatureCollection<Geometry, Properties> | null,
    categoryFilter?: string | string[],
  ): GeoJSON.FeatureCollection<Geometry, Properties> | null {
    if (!featureCollection || !categoryFilter) {
      return featureCollection;
    }

    const filterCategories = Array.isArray(categoryFilter) ? categoryFilter : [categoryFilter];

    const filteredFeatures = featureCollection.features.filter((feature) => {
      const featureCategory = feature.properties?.['category'];
      return filterCategories.includes(featureCategory);
    });

    return {
      ...featureCollection,
      features: filteredFeatures,
    };
  }

  private buildIntegrationFromCentroids(
    fc: GeoJSON.FeatureCollection<Geometry, Properties>,
    moduleCategory: Category,
    moduleCategories: Category[],
    currentLocale: string,
    isDark: boolean,
  ): MapIntegration {
    const pois: Poi[] = (fc.features ?? [])
      .filter((f): f is Feature<Geometry, Properties> => !!f && !!f.geometry && !!f.properties)
      .map((f) => this.featureToPoi(f, moduleCategory, moduleCategories, currentLocale, isDark));

    return {
      category: moduleCategory,
      categories: moduleCategories,
      poi: pois,
      layerComponent: FunfairMapCoreComponent,
      translationKey: 'feature_funfair.map.chips.funfair_plan',
      mainIcon: this.funfairConfig.map.tabIcon,
    };
  }

  private static isPosition(x: unknown): x is [number, number] {
    return (
      Array.isArray(x) && x.length >= 2 && typeof x[0] === 'number' && typeof x[1] === 'number'
    );
  }

  private collectPositions(geometry: Geometry | null | undefined): [number, number][] {
    if (!geometry) return [];
    switch (geometry.type) {
      case 'Point':
        return FunfairMapService.isPosition(geometry.coordinates)
          ? [geometry.coordinates as [number, number]]
          : [];
      case 'MultiPoint':
      case 'LineString':
        return (geometry.coordinates as unknown[]).filter(FunfairMapService.isPosition) as [
          number,
          number,
        ][];
      case 'MultiLineString':
      case 'Polygon':
        return (geometry.coordinates as unknown[]).flat(1).filter(FunfairMapService.isPosition) as [
          number,
          number,
        ][];
      case 'MultiPolygon':
        return (geometry.coordinates as unknown[]).flat(2).filter(FunfairMapService.isPosition) as [
          number,
          number,
        ][];
      case 'GeometryCollection':
        return geometry.geometries.flatMap((g) => this.collectPositions(g));
      default:
        return [];
    }
  }

  private centroidLngLat(
    geometry: Geometry | null | undefined,
  ): { lat: number; lng: number } | null {
    const positions = this.collectPositions(geometry);
    if (!positions.length) return null;
    const sum = positions.reduce(
      (acc, [lng, lat]) => {
        acc.lng += lng;
        acc.lat += lat;
        return acc;
      },
      { lng: 0, lat: 0 },
    );
    return { lng: sum.lng / positions.length, lat: sum.lat / positions.length };
  }

  public sanitizeIconKey(name?: string): string {
    if (!name) return '';
    let n = name;
    if (n.startsWith('urbo_')) n = n.replace(/^urbo_/, '');
    return /^[a-z0-9_]+$/i.test(n) ? n : '';
  }

  public mapFeatureToPoiWithDistance(
    feature: Feature<Geometry, Properties>,
    currentLocation?: { lat: number; long: number } | null,
    fallbackName?: string,
  ): PoiWithDistance | null {
    const p = feature.properties ?? {};
    let lat: number | undefined;
    let lng: number | undefined;

    if (feature.geometry?.type === 'Point' && Array.isArray(feature.geometry.coordinates)) {
      lng = Number((feature.geometry.coordinates as number[])[0]);
      lat = Number((feature.geometry.coordinates as number[])[1]);
    }
    if (
      (lat == null || lng == null) &&
      typeof p['latitude'] === 'number' &&
      typeof p['longitude'] === 'number'
    ) {
      lat = p['latitude'];
      lng = p['longitude'];
    }
    if (lat == null || lng == null) {
      const centroid = this.centroidLngLat(feature.geometry);
      if (centroid) {
        lat = centroid.lat;
        lng = centroid.lng;
      }
    }
    if (lat == null || lng == null) {
      console.warn('[Bookmarks] Skipping feature without usable coordinates:', feature);
      return null;
    }

    const moduleCategory = this.buildModuleCategory();
    const moduleCategories = this.buildCoreCategoriesFromFunfairConfig();
    const currentLocale = this.translocoService.getActiveLang();

    const lightHex = (p['primary_fill_light'] as string) || '#BE0000';
    const darkHex = (p['primary_fill_dark'] as string) || '#D34E56';
    const hex = this.themeService.select({ dark: darkHex, light: lightHex });

    const sourceCatName = String(p['category'] ?? '').trim();

    const matchingCoreCategory =
      moduleCategories.find((c) => (c.sourceCategories ?? []).some((sc) => sc === sourceCatName)) ??
      null;

    const iconFromCategoryName = this.sanitizeIconKey(
      this.dataService.getIconNameForCategory(sourceCatName),
    );

    const poiCat = PoiCategory.of(
      matchingCoreCategory?.id ?? moduleCategory.id,
      sourceCatName,
      [
        {
          value: sourceCatName || matchingCoreCategory?.getLocalizedName('EN') || 'Fun Fair',
          language: 'EN',
        },
        {
          value: sourceCatName || matchingCoreCategory?.getLocalizedName('DE') || 'Volksfest',
          language: 'DE',
        },
      ],
      StorageKeyType.SPECIAL_MAP,
      hex,
      new CustomIcon(iconFromCategoryName, darkHex, lightHex),
    );

    const additionalAttributes = new Map<string, string>();
    this.addStandNumberIfValid(p, additionalAttributes);

    const poi: Poi = new Poi({
      id: String(p['id'] ?? feature.id ?? `${lng},${lat}`),
      name: String(
        p['name'] ?? matchingCoreCategory?.getLocalizedName(currentLocale) ?? fallbackName ?? 'POI',
      ),
      description: '',
      images: [],
      url: '',
      location: new PoiLocation(new GeoCoordinates(lat, lng)),
      contactPoint: new PoiContactPoint('', '', ''),
      dateModified: String(p['dateModified'] ?? new Date().toISOString()),
      categories: [poiCat],
      modulePath: this.funfairModuleInfo?.id ?? 'fun-fair',
      accesbilityFeatures: [],
      additionalInfo: poiCat.getLocalizedName(currentLocale) ?? '',
      additionalAttributes: additionalAttributes,
    });

    const distance =
      currentLocation != null
        ? getDistance(
            { latitude: currentLocation.lat, longitude: currentLocation.long },
            { latitude: lat, longitude: lng },
          )
        : undefined;

    return new PoiWithDistance(poi, distance);
  }

  public mapFeaturesToPoiWithDistance(
    features: Feature<Geometry, Properties>[],
    currentLocation?: { lat: number; long: number } | null,
    fallbackName?: string,
  ): PoiWithDistance[] {
    return features
      .map((feature) => this.mapFeatureToPoiWithDistance(feature, currentLocation, fallbackName))
      .filter((x): x is PoiWithDistance => !!x);
  }

  async getBySearchTerm(
    searchTerm: string,
    page = 1,
    size = 10,
  ): Promise<Observable<FunfairSearchResult>> {
    const features = await this.dataService.searchFeaturesByValues(searchTerm);
    const items: FeedItem[] = features.map((feature) => {
      const id = String(feature.properties?.['id'] ?? feature.id ?? cryptoRandomId());
      const title = String(feature.properties?.['name'] ?? 'Unknown Attraction');
      const categoryName = String(feature.properties?.['category'] ?? '');

      return {
        id,
        moduleId: this.moduleId,
        moduleName: 'feature_funfair.module_name',
        pluralModuleName: 'feature_funfair.module_name',
        baseRoutePath: this.moduleId,
        icon: this.funfairModuleInfo.icon,
        title,
        subtitle: categoryName,
        creationDate: new Date(),
        cardComponent: FunfairPoiCardComponent,
        forYouComponent: FunfairPoiCardComponent,
        relevancy: 1,
        layoutType: FeedItemLayoutType.card,
      };
    });

    const safeSize = Math.max(1, Math.trunc(size || 10));
    const pageIndex = Math.max(0, Math.trunc((page || 1) - 1));

    const start = pageIndex * safeSize;
    const end = start + safeSize;
    const paginatedItems = items.slice(start, end);

    return of({ items: paginatedItems, total: items.length });
  }
}

function cryptoRandomId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export interface FunfairSearchResult {
  items: FeedItem[];
  total: number;
}
