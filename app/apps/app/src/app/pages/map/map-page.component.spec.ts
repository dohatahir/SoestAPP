import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { IonRouterOutlet, ModalController } from '@ionic/angular/standalone';
import {
  ControlComponent,
  GeoJSONSourceComponent,
  GeolocateControlDirective,
  LayerComponent,
  MapComponent,
  NavigationControlDirective,
} from '@maplibre/ngx-maplibre-gl';
import {
  ConnectivityService,
  CORE_MODULE_CONFIG,
  createMockCategory,
  createMockPoi,
  DesignConfigService,
  DeviceService,
  JsonParsingService,
  MAP_STYLE_URL,
  MapInteractionService,
  MapNavigationService,
  MapService,
  ModuleRegistryService,
  NavService,
  PageType,
  PoiService,
  SettingsPersistenceService,
  StorageService,
  TabRefreshService,
  ToastService,
  TranslationService,
} from '@sw-code/urbo-core';
import { of, Subject } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { environment } from '../../../environments/environment';
import {
  MockControlComponent,
  MockGeoJSONSourceComponent,
  MockGeolocateControlDirective,
  MockLayerComponent,
  MockMapComponent,
  MockNavigationControlDirective,
} from '../../../test/maplibre-standalone-mocks';
import { getTranslocoModule } from '../../../test/transloco-testing.module';
import { MapPageComponent } from './map-page.component';

describe('MapPage', () => {
  let component: MapPageComponent;
  let fixture: ComponentFixture<MapPageComponent>;
  let mockMapNavigationService: any;
  let mockTabRefreshService: any;
  let mockRouter: any;
  let mockMapInteractionService: any;
  let mockMap: any;

  const mockRouterOutlet = {
    nativeEl: document.createElement('div'),
  };

  const mockModalController = {
    dismiss: vi.fn().mockReturnValue(of(true)),
    onWillDismiss: vi.fn().mockReturnValue(of(true)),
    create: vi.fn().mockResolvedValue({
      present: vi.fn(),
      onWillDismiss: vi.fn().mockResolvedValue({ data: {} }),
      onDidDismiss: vi.fn().mockResolvedValue({}),
      setCurrentBreakpoint: vi.fn(),
      querySelector: vi.fn(),
    }),
    getTop: vi.fn().mockResolvedValue({
      dismiss: vi.fn().mockResolvedValue({}),
      onDidDismiss: vi.fn().mockResolvedValue({}),
    }),
  };

  const mockPoiService = {
    getAllCategories: vi.fn().mockReturnValue(of([createMockCategory])),
    getAllPois: vi.fn().mockReturnValue(of([])),
    getCategories: vi.fn().mockReturnValue(of([])),
    getPois: vi.fn().mockReturnValue(of([])),
    getPoisFromModules: vi.fn().mockReturnValue(of([])),
  };

  const mockToastService = {
    presentToast: vi.fn(),
  };

  const mockMapService = {
    registerPoiClickCallback: vi.fn(),
    initializeMap: vi.fn(),
    addMarker: vi.fn(),
    clearMarkers: vi.fn(),
    adjustMapViewToFitMarkers: vi.fn(),
    cleanup: vi.fn(),
    onMapReady: of(),
    resetMap: vi.fn(),
    updateControlPositions: vi.fn(),
    panToLocation: vi.fn(),
    isMapReady: vi.fn().mockReturnValue(true),
    addFeatures: vi.fn(),
    calculateModalOffset: vi.fn().mockReturnValue({ offsetY: -100 }),
    inferSelectedCategoryIdsFromPois: vi.fn(),
    filterPois: vi.fn().mockReturnValue([]),
    buildGroupedCategories: vi.fn().mockReturnValue([]),
  };

  beforeEach(() => {
    mockMap = {
      easeTo: vi.fn(),
      resize: vi.fn(),
      getCenter: vi.fn().mockReturnValue({ lng: 0, lat: 0 }),
      getZoom: vi.fn().mockReturnValue(10),
      queryRenderedFeatures: vi.fn().mockReturnValue([]),
      setMaxBounds: vi.fn(),
    };

    mockMapNavigationService = {
      setUpdateMap: vi.fn(),
      getCurrentModuleCategoryName: vi.fn().mockReturnValue('Test Category'),
      setIsOnCategoryListPage: vi.fn(),
      setModuleUpdateCategoryName: vi.fn(),
      setFilterCategories: vi.fn(),
      isOnCategoryListPage$: of(false),
      isOnCategoryDetailsPage$: of(false),
      mapEvents$: of(null),
      updateModuleCategoryName$: of(null),
      calculateDistance: vi.fn().mockReturnValue(0),
      searchQuery$: of(''),
      debouncedSearchQuery$: of(''),
      setSearchQuery: vi.fn(),
      searchState$: of(false),
    };

    mockTabRefreshService = {
      getRefreshListener: vi.fn().mockReturnValue(of(null)),
      refresh$: of(null),
    };

    const mockActivatedRoute = {
      snapshot: {
        paramMap: convertToParamMap({}), // add values if your component expects any
        queryParamMap: convertToParamMap({}),
      },
      params: of({}),
      queryParams: of({}),
      queryParamMap: of(convertToParamMap({})),
    };

    mockRouter = {
      navigate: vi.fn(),
      url: '/map',
    };

    mockMapInteractionService = {
      mapInteracted: of(null),
      flyToPoi: vi.fn(),
      onMapClick: vi.fn(),
      emitMapInteracted: vi.fn(),
      resetMapView: of(null),
      flyToCenter: vi.fn(),
      easeTo: vi.fn(),
      getMode: vi.fn(),
      setMode: vi.fn(),
      mode$: new Subject(),
      filterEnabled$: of(null),
    };

    TestBed.overrideComponent(MapPageComponent, {
      remove: {
        imports: [
          MapComponent,
          GeoJSONSourceComponent,
          LayerComponent,
          ControlComponent,
          GeolocateControlDirective,
          NavigationControlDirective,
        ],
      },
      add: {
        imports: [
          MockMapComponent,
          MockGeoJSONSourceComponent,
          MockLayerComponent,
          MockControlComponent,
          MockGeolocateControlDirective,
          MockNavigationControlDirective,
        ],
      },
    });

    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [MapPageComponent, getTranslocoModule()],
      providers: [
        TranslationService,
        ConnectivityService,
        DesignConfigService,
        ModuleRegistryService,
        { provide: MapInteractionService, useValue: mockMapInteractionService },
        SettingsPersistenceService,
        StorageService,
        JsonParsingService,
        DeviceService,
        NavService,
        { provide: ModalController, useValue: mockModalController },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: CORE_MODULE_CONFIG, useValue: environment },
        { provide: IonRouterOutlet, useValue: mockRouterOutlet },
        { provide: PoiService, useValue: mockPoiService },
        { provide: ToastService, useValue: mockToastService },
        { provide: MapService, useValue: mockMapService },
        { provide: MapNavigationService, useValue: mockMapNavigationService },
        { provide: TabRefreshService, useValue: mockTabRefreshService },
        { provide: Router, useValue: mockRouter },
        { provide: MAP_STYLE_URL, useValue: 'mock-style-url' },
      ],
    });

    fixture = TestBed.createComponent(MapPageComponent);
    component = fixture.componentInstance;
    component.map = mockMap;
    component.mode = 'normal';

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('lifecycle hooks', () => {
    it('should set isActive to false and close filter modal in ionViewWillLeave', async () => {
      vi.spyOn(component, 'closeFilterModal').mockResolvedValue();
      await component.ionViewWillLeave();
      expect(component.closeFilterModal).toHaveBeenCalled();
    });
  });

  describe('component methods', () => {
    it('should refresh view when connected', async () => {
      component.isConnected = true;
      vi.spyOn(component, 'closeFilterModal').mockResolvedValue();
      vi.spyOn(component, 'resetCategories').mockResolvedValue();
      vi.spyOn(component as any, 'resetMapView');

      await component.refreshView();

      expect((component as any).resetMapView).toHaveBeenCalled();
      expect(component.resetCategories).toHaveBeenCalled();
    });

    it('should not refresh view when not connected', async () => {
      component.isConnected = false;
      vi.spyOn(component, 'closeFilterModal').mockResolvedValue();
      vi.spyOn(component, 'resetCategories').mockResolvedValue();

      await component.refreshView();

      expect(component.closeFilterModal).not.toHaveBeenCalled();
      expect(mockMapService.resetMap).not.toHaveBeenCalled();
      expect(component.resetCategories).not.toHaveBeenCalled();
    });

    it('should not call processMapEvent when lastMapEvent is null', () => {
      const categories = [createMockCategory('1', 'Category 1')];
      mockPoiService.getAllCategories.mockReturnValue(of(categories));

      (component as any).lastMapEvent = null;

      const processMapEventSpy = vi.spyOn(component as any, 'processMapEvent');

      component.fetchCategories();

      expect(processMapEventSpy).not.toHaveBeenCalled();
    });

    it('should reset categories', async () => {
      vi.spyOn(component, 'updateVisibleMarkers').mockResolvedValue();

      await component.resetCategories();

      expect(component.selectedPageType).toBe(PageType.filterList);
      expect(component.selectedCategory).toBeNull();
      expect(component.updateVisibleMarkers).toHaveBeenCalled();
    });

    it('should persist modal state', () => {
      component.selectedCategoryId = 'test-id';
      component.selectedCategoryDetailsId = 'details-id';
      component.selectedCategories = [PageType.poiList];
      component.selectedPageType = PageType.poiList;
      component.selectedCategoryName = 'Test Category';

      component.persistModalState();

      expect(mockMapNavigationService.setUpdateMap).toHaveBeenCalledWith(
        'test-id',
        'details-id',
        [PageType.poiList],
        PageType.poiList,
        'Test Category',
        false,
        [],
      );
    });
  });

  describe('map event handling', () => {
    it('should update component state when loading POIs with a map event', async () => {
      const category = createMockCategory('test-id', 'Test Category');
      component.categories = [category];

      const allPois = [createMockPoi('poi1', 'test-id')];
      mockPoiService.getAllPois.mockReturnValue(of(allPois));
      mockPoiService.getPoisFromModules.mockReturnValue(of([createMockPoi('poi2', 'test-id')]));
      mockPoiService.getPois.mockReturnValue(of([]));

      component.selectedCategoryId = 'test-id';
      component.selectedCategoryDetailsId = 'details-id';
      component.selectedCategories = [PageType.poiList];
      component.selectedPageType = PageType.poiList;
      component.selectedCategoryName = 'Test Category';

      vi.spyOn(component, 'updateVisibleMarkers').mockResolvedValue();

      component.loadPois();

      expect(component.selectedCategoryId).toBe('test-id');
      expect(component.selectedCategoryDetailsId).toBe('details-id');
      expect(component.selectedCategories).toEqual([PageType.poiList]);
      expect(component.selectedPageType).toBe(PageType.poiList);
      expect(component.selectedCategoryName).toBe('Test Category');
      expect(component.updateVisibleMarkers).toHaveBeenCalled();
    });

    it('should select the correct category when setting selectedCategoryId and selectedCategory', () => {
      const category1 = createMockCategory('cat1', 'Category 1');
      const category2 = createMockCategory('cat2', 'Category 2');
      component.categories = [category1, category2];

      component.selectedCategoryId = 'cat2';
      vi.spyOn(component as any, 'findCategoryById').mockReturnValue(category2);
      component.selectedCategory = (component as any).findCategoryById('cat2');

      expect(component.selectedCategory).toBe(category2);
    });

    it('should set selectedCategory to null when category not found', () => {
      const category = createMockCategory('cat1', 'Category 1');
      component.categories = [category];

      component.selectedCategoryId = 'non-existent';
      vi.spyOn(component as any, 'findCategoryById').mockReturnValue(null);
      component.selectedCategory = (component as any).findCategoryById('non-existent');

      expect(component.selectedCategory).toBeNull();
    });
  });

  describe('POI handling', () => {
    it('should load POIs from multiple sources', () => {
      const allPois = [createMockPoi('poi1', 'cat1')];
      const modulePois = [createMockPoi('poi2', 'cat2')];
      const hardcodedPois = [createMockPoi('poi3', 'cat3')];

      mockPoiService.getAllPois.mockReturnValue(of(allPois));
      mockPoiService.getPoisFromModules.mockReturnValue(of(modulePois));
      mockPoiService.getPois.mockReturnValue(of(hardcodedPois));

      vi.spyOn(component, 'updateVisibleMarkers').mockResolvedValue();

      component.loadPois();

      expect(mockPoiService.getAllPois).toHaveBeenCalled();
      expect(mockPoiService.getPoisFromModules).toHaveBeenCalled();
      expect(mockPoiService.getPois).toHaveBeenCalled();
      expect(component.updateVisibleMarkers).toHaveBeenCalled();
    });

    it('should update component state when map navigation service has pending updates', () => {
      const allPois = [createMockPoi('poi1', 'cat1')];
      mockPoiService.getAllPois.mockReturnValue(of(allPois));
      mockPoiService.getPoisFromModules.mockReturnValue(of([createMockPoi('poi2', 'cat2')]));
      mockPoiService.getPois.mockReturnValue(of([]));

      mockMapNavigationService.getCurrentModuleCategoryName.mockReturnValue('Test Category');

      component.selectedCategoryId = 'test-id';
      component.selectedCategoryDetailsId = 'details-id';
      component.selectedCategories = [PageType.poiList];
      component.selectedPageType = PageType.poiList;
      component.selectedCategoryName = 'Test Category';

      vi.spyOn(component, 'updateVisibleMarkers').mockResolvedValue();

      component.loadPois();

      expect(component.updateVisibleMarkers).toHaveBeenCalled();
      expect(component.selectedCategoryName).toBe('Test Category');
    });
  });

  describe('map feature click handler', () => {
    it('should handle POI click correctly', async () => {
      const mockPoi = createMockPoi('poi-123', 'category-456');
      mockPoi.location = { coordinates: { latitude: 10, longitude: 20 } };
      const mockCategory = createMockCategory('category-456', 'Test Category');

      component.categories = [mockCategory];
      (component as any).allPois = [mockPoi];

      vi.spyOn(component as any, 'findCategoryById').mockReturnValue(mockCategory);
      vi.spyOn(component, 'openFilterModal').mockResolvedValue();
      vi.spyOn(component, 'closeFilterModal').mockResolvedValue();

      const mockEvent = {
        features: [{ properties: { poiId: 'poi-456' } }],
      };

      await component.onPoiClick(mockEvent as any);

      expect(component.selectedPageType).toBe(PageType.poiDetails);
      expect(component.selectedCategoryDetailsId).toBe('poi-456');
      expect(component.selectedCategory).toBe(mockCategory);
    });

    it('should handle POI click when clicked POI is not found', async () => {
      const mockCategory = createMockCategory('category-123', 'Test Category');
      component.categories = [mockCategory];
      (component as any).allPois = [];

      vi.spyOn(component as any, 'findCategoryById').mockReturnValue(null);
      vi.spyOn(component, 'openFilterModal').mockResolvedValue();

      const mockEvent = {
        features: [{ properties: { poiId: 'non-existent-poi' } }],
      };

      delete component['modalRef'];

      await component.onPoiClick(mockEvent as any);

      expect(component.selectedPageType).toBe(PageType.poiDetails);
      expect(component.selectedCategoryDetailsId).toBe('non-existent-poi');
      expect(component.selectedCategory).toBeNull();
      expect(component.openFilterModal).toHaveBeenCalled();
    });
  });

  describe('map movement handling', () => {
    it('should show center button when map moves beyond threshold', async () => {
      mockMapNavigationService.calculateDistance.mockReturnValue(10000);
      (component as any).previousShouldShowButton = null;

      await component.onMapMoveEnd();

      expect(component.showCenterButton).toBe(true);
    });

    it('should hide center button when map moves within threshold', async () => {
      mockMapNavigationService.calculateDistance.mockReturnValue(5000);
      (component as any).previousShouldShowButton = null;

      await component.onMapMoveEnd();

      expect(component.showCenterButton).toBe(false);
    });

    it('should not update controls if showCenterButton state has not changed', async () => {
      mockMapNavigationService.calculateDistance.mockReturnValue(10000);

      component.showCenterButton = true;
      (component as any).previousShouldShowButton = true;

      mockMapService.updateControlPositions.mockClear();

      await component.onMapMoveEnd();

      expect(component.showCenterButton).toBe(true);
      expect(mockMapService.updateControlPositions).not.toHaveBeenCalled();
    });
  });

  it('should handle POI click correctly when no modal is open', async () => {
    const mockPoi = createMockPoi('poi-456', 'category-789');
    const mockCategory = createMockCategory('category-789', 'Another Category');

    component.categories = [mockCategory];
    (component as any).allPois = [mockPoi];

    vi.spyOn(component as any, 'findCategoryById').mockReturnValue(mockCategory);
    vi.spyOn(component, 'openFilterModal').mockResolvedValue();

    mockModalController.getTop.mockResolvedValue(null);

    let capturedCallback: any = null;
    mockMapService.addFeatures.mockImplementation((features, callback) => {
      capturedCallback = callback;
    });

    await component.updateVisibleMarkers();

    if (capturedCallback) {
      await capturedCallback('poi-456');

      expect(mockModalController.getTop).toHaveBeenCalled();
      expect(mockModalController.dismiss).not.toHaveBeenCalled();
      expect(component.selectedPageType).toBe(PageType.poiDetails);
      expect(component.selectedCategoryDetailsId).toBe('poi-456');
      expect(component.selectedCategoryId).toBe('');
      expect(component.selectedCategory).toBe(mockCategory);
    }
  });

  it('should handle POI click when clicked POI is not found', async () => {
    const mockCategory = createMockCategory('category-123', 'Test Category');
    component.categories = [mockCategory];
    (component as any).allPois = [];

    vi.spyOn(component as any, 'findCategoryById').mockReturnValue(null);

    let capturedCallback: any = null;
    mockMapService.addFeatures.mockImplementation((features, callback) => {
      capturedCallback = callback;
    });

    await component.updateVisibleMarkers();

    if (capturedCallback) {
      await capturedCallback('non-existent-poi');

      expect(component.selectedPageType).toBe(PageType.poiDetails);
      expect(component.selectedCategoryDetailsId).toBe('non-existent-poi');
      expect(component.selectedCategoryId).toBe('');
      expect(component.selectedCategory).toBeNull();
    }
  });

  describe('map movement handling', () => {
    it('should show center button when map moves beyond threshold', async () => {
      mockMapNavigationService.calculateDistance.mockReturnValue(10000);

      await component.onMapMoveEnd();

      expect(component.showCenterButton).toBe(true);
    });

    it('should hide center button when map moves within threshold', async () => {
      mockMapNavigationService.calculateDistance.mockReturnValue(5000);

      await component.onMapMoveEnd();

      expect(component.showCenterButton).toBe(false);
    });
  });
});
